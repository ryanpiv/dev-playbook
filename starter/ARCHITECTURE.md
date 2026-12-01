# Architecture

What this system is, how its pieces fit, the rules that must not break, and how code in this
repo is written. It is for whoever changes the code next, a person or an AI agent.
[README.md](README.md) says what the product does and how to run it.
[DECISIONS.md](DECISIONS.md) says why it is this way and where it is going.

**Keep this file true.** A change that makes a line here wrong fixes that line in the same
commit: add what is new, alter what moved, delete what is gone. Where the code and this file
disagree, the code is right and this file has a bug to fix. It describes what exists; plans
and reasons go in DECISIONS.md.

In this file: [the system](#the-system-in-one-page) · [rules](#rules-that-must-not-break) ·
[stack](#stack) · [folders](#folder-layout) · [naming](#casing-and-naming) ·
[components](#component-anatomy) · [routes](#routes) · [settings](#settings) ·
[styles](#styles) · [testing](#testing) · [where a new thing goes](#where-a-new-thing-goes) ·
[checking a change](#checking-a-change) · [temporary by design](#temporary-by-design)

## The system in one page

One Next.js app. There is no database, no server code of its own and no environment variable
yet. Both pages are prerendered at build time (`next build` reports `/` and `/_not-found` as
static).

```text
reading   browser → app/page.tsx (server component) → data from src/data/
            → components render on the server → static HTML
writing   none yet
```

## Rules that must not break

1. **Routes are thin.** `src/app/**/page.tsx` composes components and reads data; markup lives
   in `src/components/`, logic in `src/utils/` or `src/server/`.
2. **A value the server and the browser both read lives in `src/data/`, never in a
   `"use client"` file.** A server component importing it from a client file gets a reference,
   not the value, silently. `src/data/__tests__/sharedValues.test.ts` fails on any
   `export const` in a client file.
3. **Colours come from `_palettes.scss` only.** Modules use the Sass names in `_tokens.scss`,
   never a hex value, and `src/styles/__tests__/palettes.test.ts` holds every palette to WCAG AA.

## Stack

- **Next.js 16** (App Router, Turbopack) + **React 19** + **TypeScript 5**. Node 20.9 or newer.
- **Sass + CSS Modules** (`*.module.scss`) with **BEM** inside modules.
- **Jest** via `next/jest` + Testing Library + **MSW** (`src/msw`), pinned at `msw@2.2.14`.
- **ESLint 9** with `eslint-config-next` (flat config). `next lint` no longer exists; `npm run
  lint` runs `eslint`.

No Tailwind, no global utility CSS, no ORM, no client-side data library, no web fonts yet
(the system font stack). A new runtime dependency is a decision: say why in DECISIONS.md.

## Folder layout

```text
src/
  app/          # Next.js routes only: layout.tsx, page.tsx, home.module.scss
  components/   # React components, one PascalCase folder each
  data/         # Types, option lists, labels and constants shared across layers (site.ts)
  utils/        # Non-React helpers, camelCase files (cx.ts)
  msw/          # For tests: Mock Service Worker handlers and server
  styles/       # globals, palettes, tokens and mixins
```

`hooks/` (React hooks) and `server/` (server-only code, one folder per domain) are created
with their first file; their import aliases are already set. Config files sit next to `src/`:
`next.config.ts`, `eslint.config.mjs`, `jest.config.mjs`, `jest.environment.mjs`,
`jest.setup.ts`, `tsconfig.json`.

## Casing and naming

| Kind | Case | Example |
|---|---|---|
| React components (folders + `.tsx`) | PascalCase | `PageHeader/PageHeader.tsx` |
| Everything else | camelCase | `cx.ts`, `site.ts`, `_tokens.scss` |

Components are named function exports (`export function PageHeader`), never default
exports, except where Next.js requires one (`page.tsx`, `layout.tsx`). Constants that are
data are `UPPER_SNAKE` (`SITE`, `STARTER_FEATURES`). Function names start with the verb that
is their contract: `get*`, `create*` / `update*` / `delete*`, `build*`, `format*`, `parse*`,
`is*` / `has*` / `can*`, `handle*` / `on*`, and `*Action` for a server action.

Formatting: 2 spaces, double quotes, semicolons.

## Component anatomy

```text
PageHeader/
  index.ts                  # barrel: export { PageHeader } from "./PageHeader";
  PageHeader.tsx
  PageHeader.module.scss
  __tests__/PageHeader.test.tsx
```

Internal pieces sit beside the component and are not re-exported from `index.ts`. Class
names are BEM inside the module (`.pageHeader`, `.pageHeader__title`) and read as
`styles.pageHeader__title`; join several with `cx` from `@utils/cx`. A client component
(`"use client"`) is the smallest piece that needs the browser, and exports components and
hooks only.

| Component | Purpose |
|---|---|
| `PageHeader` | optional eyebrow, the page's `h1`, optional lede |

## Routes

| Address | File | What it is |
|---|---|---|
| `/` | `src/app/page.tsx` | the home page: `PageHeader` and the list in `STARTER_FEATURES` |

`layout.tsx` imports `globals.scss` and sets the title template and description from `SITE`
(`src/data/site.ts`).

## Settings

No environment variables. `.gitignore` ignores every `.env*` file except `.env.example`;
the first variable gets a line in `.env.example`, a row here, and is read once behind a
function where it is used.

## Styles

Every module needs one import, by relative path (Turbopack ignores
`sassOptions.includePaths`):

```scss
@use "../../styles" as *;   // from src/components/Name/; "../styles" from src/app/
```

| File | Holds |
|---|---|
| `_palettes.scss` | `$palettes`: a `"light"` and a `"dark"` map of colours, keys quoted |
| `globals.scss` | writes the light palette as `--color-*` on `:root`, the dark one under `prefers-color-scheme: dark`; reset, body, headings, links, focus |
| `_tokens.scss` | Sass names over the custom properties (`$color-ink: var(--color-ink)`), fonts, spacing `$space-1`…`$space-7`, `$radius-md`, `$bp-md` (760px), `$content-max` |
| `_mixins.scss` | `page-container`, `respond-down($bp)`, `eyebrow`, `focus-ring` |
| `_index.scss` | forwards tokens and mixins |

- A heading's size is `--fs`, never `font-size`: `globals.scss` sets
  `font-size: calc(var(--fs) * var(--display-scale, 1))` on `h1`–`h3`.
- Layout is desktop first; `respond-down($bp-md)` handles phones.
- Add a mixin the second time a pattern appears, and add its name to the table above.
- Focus is the ring from `globals.scss`; a component may add to it, never remove it.

## Testing

- `npm test` runs Jest. Tests live in `__tests__/` beside what they test: one per component
  folder, one shared per `utils/`, `data/`, `styles/` and `msw/`.
- Query the way a person would: by role and name, then text. CSS Modules resolve to their
  class names, so `toHaveClass("pageHeader__eyebrow")` works.
- The environment is `jest.environment.mjs`: `jest-fixed-jsdom` (Node's fetch classes, so
  MSW can intercept) with jsdom's `FormData` put back (React's form actions need it).
  `src/msw/__tests__/testSetup.test.ts` fails first if an upgrade breaks either.
- MSW is wired in `jest.setup.ts` with `onUnhandledRequest: "error"`. Add app endpoints to
  `src/msw/handlers.ts`; override per test with `server.use(…)`.
- A file that needs Node, not a DOM (source scans, Sass compiles), starts with
  `/** @jest-environment node */`.
- Guard tests read the source or compile the styles: `sharedValues.test.ts`,
  `palettes.test.ts`. Each also checks it found what it scans, so a moved folder can't make
  it pass by looking at nothing.

## Where a new thing goes

| Adding | Goes in | And also |
|---|---|---|
| a page | `src/app/<address>/page.tsx`, composing components | a row under [Routes](#routes) |
| something on screen | `src/components/Name/` with `index.ts`, module and test | a row in the component table |
| a label, option list, limit or shared constant | `src/data/`, exported and named | nothing: everyone reads it from there |
| a helper with no React in it | `src/utils/name.ts` | `src/utils/__tests__/name.test.ts` |
| behaviour a component needs from the browser | `src/hooks/useName.ts` | `src/hooks/__tests__/useName.test.ts` |
| a read or write of stored data | `src/server/<domain>/`: `actions.ts` is the boundary (session, parse, permission, use case, revalidate), the other files take typed arguments | a test of who is refused |
| a colour | both maps in `_palettes.scss` and a name in `_tokens.scss` | a pair in `palettes.test.ts` if text sits on it |
| a style used a second time | a mixin in `_mixins.scss` | its name in the Styles table |
| an endpoint the browser calls | its handler in `src/msw/handlers.ts` | |
| an environment variable | `.env.example`, read once behind a function | a row under [Settings](#settings), the README |
| a runtime dependency | `package.json` | the reason in DECISIONS.md, the Stack list |

## Checking a change

1. `npm run check` (lint, `tsc --noEmit`, tests) passes, then `npm run build`.
2. Look at it: `npm run dev`, at phone width and desktop width, light and dark (the system
   setting).
3. If the change made a line in this file, README.md or DECISIONS.md untrue, fix it in the
   same commit.

## Temporary by design

- **No fonts are loaded.** The system stack stands in until a typeface is chosen; then add it
  with `next/font` and a token.
- **Light and dark follow the system only.** A reader's own switch would put `data-theme` on
  `<html>` and move the palette blocks under it.
