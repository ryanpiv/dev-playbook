# Testing

Jest through `next/jest`, Testing Library and MSW, as set up in the [starter](../starter/). A
self-hosted project with workspaces uses Vitest instead, with the same API and the same kinds
of tests; what changes is in [self-hosted.md](self-hosted.md#testing).

In this file: [setup](#setup) · [writing tests](#writing-tests) · [server actions](#server-actions) ·
[guard tests](#guard-tests) · [Sass tests](#sass-tests) · [what jsdom can't show](#what-jsdom-cant-show) ·
[the checks](#the-checks)

## Setup

| File | What it does |
|---|---|
| `jest.config.mjs` | `nextJest({ dir: "./" })`, the custom environment, `jest.setup.ts`, `testMatch: ["**/__tests__/**/*.test.[jt]s?(x)"]`, and `moduleNameMapper` mirroring every alias in `tsconfig.json` |
| `jest.environment.mjs` | `jest-fixed-jsdom` with jsdom's own `FormData` put back |
| `jest.setup.ts` | `@testing-library/jest-dom`, and the MSW server: `listen({ onUnhandledRequest: "error" })`, `resetHandlers` after each, `close` after all |
| `src/msw/handlers.ts`, `server.ts` | the app's endpoints as tests see them; `setupServer(...handlers)` from `msw/node` |

Why each piece is the way it is:

- **The config is `.mjs` and imports `next/jest.js`** with the extension. `jest.config.ts`
  with `import nextJest from "next/jest"` fails with `ERR_MODULE_NOT_FOUND`.
- **`jest-fixed-jsdom`**, because plain jsdom lacks `Request`, `Response`, `TextEncoder` and
  `MessagePort`, which MSW 2 needs. Hand-written polyfills (undici) failed one global at a time.
- **jsdom's `FormData` is restored** on top of it. `jest-fixed-jsdom` swaps in Node's, which
  cannot read a `<form>`; React builds a `FormData` from the form on every form action, so with
  Node's in place no action is ever called. The environment reads jsdom's class from
  `Symbol.for("[webidl2js] constructor registry")` and throws if it is gone.
- **The environment is an ES module** (`.mjs`), so ESLint's `no-require-imports` has nothing to
  say about it.
- **MSW is pinned at 2.2.14.** Later releases bring ESM-only dependencies that Jest can't
  parse even with `transformIgnorePatterns`. Upgrading means Jest's ESM mode or Vitest.
- `src/msw/__tests__/testSetup.test.ts` in the starter checks all of this: a fetch answered by
  a handler, an unhandled request refused, and a form read into `FormData`. Run with plain
  `jest-fixed-jsdom`, the last one fails, which is how you know it guards something.

## Writing tests

- Component tests sit in the component's `__tests__/`. Utils, hooks, data and each server
  domain share one `__tests__/` per folder.
- Query the way a person would: by role and name, then by text. CSS Modules resolve to their
  class names under `next/jest`, so `toHaveClass("button--ghost")` checks a variant.
- A file that needs Node rather than a DOM (reading the source, compiling Sass, a server
  action) starts with `/** @jest-environment node */`.
- Build test data with `make*` helpers in `src/msw/fixtures.ts`, one per type, with sensible
  defaults and overrides: `makeItem({ title: "…" })`. A fixture of a complicated shape (a tree,
  a schedule) names its ids at the top of the tests that use it.
- A component that reads a provider's hook is rendered inside the provider in its test. Mock
  `next/navigation` (`jest.mock("next/navigation", () => ({ useRouter: jest.fn() }))`) and
  assert on what `router.replace` was sent.
- Something with no DOM in jsdom (Web Audio, WebGL, a canvas scene) gets a fake installed by
  the test, or is mocked at its module and the test checks what surrounds it. A fake clock
  that only moves when the test moves it makes time-based behaviour testable.

## Server actions

- A component that calls a server action mocks the action module and asserts on the
  `FormData` the action received:
  `jest.mock("@server/items/actions", () => ({ saveItemAction: jest.fn() }))`.
- A save that gets no answer is a mocked action that rejects
  (`mockRejectedValue(new TypeError("Failed to fetch"))`). Assert on what is still in the
  fields as well as on the message: keeping what was typed is the half that breaks.
- A server action itself is tested with the session and the use cases mocked, to pin down who
  is refused. Such a file runs in the node environment and mocks `next/cache`,
  `next/navigation`, the session module and whatever would reach the database.
- A write of several statements is tested with `@server/db` mocked: the statements' order, the
  values each gets, and what the function returns when nothing matched. A test that counts the
  `$n` placeholders in each statement against the values it is handed catches mistakes before
  Postgres does.
- SQL itself is checked by running the app against a dev database.

## Guard tests

A guard test reads the source (or compiles the styles) and fails when a rule that the type
checker can't see is broken. Each guard also checks that it found what it scans, so a moved
folder can't make it pass by looking at nothing.

| Guard | Fails when | Why |
|---|---|---|
| `data/__tests__/sharedValues.test.ts` (in the starter) | a `"use client"` file has an `export const` | a server component importing it gets a client reference, not the value, silently |
| every form goes through the wrapper | a `<form action={somethingAction}>` appears, or `useActionState` is called outside the one hook that wraps it | a bare server action that gets no answer replaces the page with the error page and loses what was typed (see [lessons](lessons.md#forms-and-server-actions)) |
| the Sass test | a theme id differs between the styles and the TypeScript list, a theme block leaves out a property, or a palette's contrast is below WCAG AA | see below |

The pattern, from the starter:

```ts
/** @jest-environment node */
function listSources(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return entry.name === "__tests__" ? [] : listSources(path);
    return /\.tsx?$/.test(entry.name) ? [path] : [];
  });
}
// …then filter by what the rule is about, and expect the offenders to equal [].
```

## Sass tests

Colours are checked by compiling the Sass, not by looking. A test in the node environment runs
`sass.compileString` over the palette file with `loadPaths: [stylesFolder]`, writes each
palette out as a class of plain declarations, parses them back, and checks:

- every palette sets the same names as the first;
- the contrast of each text colour on each background it sits on: 7 to 1 for body text,
  4.5 to 1 for muted text, links and button text, 3 to 1 for large display text;
- when themes are chosen by id, that the ids in the styles match the ids in `src/data/`.

The starter's `src/styles/__tests__/palettes.test.ts` is the small version. Such a test once
caught a green that was too pale on two tinted pages.

## What jsdom can't show

Unit tests passing on each half prove nothing about the join. Check in a real browser:

- anything sticky (scroll a page taller than the window), focus and blur, layout at phone
  width (375 by 667) and desktop width;
- that something said to be remembered is remembered, by arriving at the plain address;
- a form's fields after a failed save (React resets fields after an action even when they are
  controlled, and jsdom tests pass);
- sound, the screen wake lock and anything else a phone does differently, on a real phone.

The ways to do that from an agent's browser tab are in [lessons](lessons.md#checking-in-an-agents-browser).

## The checks

Five, in the starter, all clean before a commit:

```bash
npm install
npm run lint        # eslint
npm run typecheck   # tsc --noEmit
npm test            # jest
npm run build       # next build
```

`npm run check` runs the middle three.
