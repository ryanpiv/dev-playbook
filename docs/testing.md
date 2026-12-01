# Testing

Jest through `next/jest`, Testing Library and MSW. Nothing here names a version: set it up
with whatever is current, prove it with the setup tests, and reach for a fix under
[last needed](#last-needed) only when a setup test fails.

Vitest works as well, with fewer fixes; see [Vitest instead](#vitest-instead). A self-hosted
project with workspaces uses it, and what else changes there is in
[self-hosted.md](self-hosted.md#testing).

In this file: [setting it up](#setting-it-up) · [the setup tests](#the-setup-tests) ·
[last needed](#last-needed) · [Vitest instead](#vitest-instead) · [writing tests](#writing-tests) · [server actions](#server-actions) ·
[guard tests](#guard-tests) · [Sass tests](#sass-tests) · [what jsdom can't show](#what-jsdom-cant-show) ·
[the checks](#the-checks)

## Setting it up

`jest.config.mjs`, at the root:

```js
import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

/** @type {import('jest').Config} */
const config = {
  coverageProvider: "v8",
  testEnvironment: "jest-fixed-jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  testMatch: ["**/__tests__/**/*.test.[jt]s?(x)"],
  moduleNameMapper: {
    // one line per alias in tsconfig.json, e.g.
    "^@/(.*)$": "<rootDir>/src/$1",
    "^@components/(.*)$": "<rootDir>/src/components/$1",
  },
};

export default createJestConfig(config);
```

`jest.setup.ts`:

```ts
import "@testing-library/jest-dom";
import { server } from "@mocks/server";

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

`src/mocks/handlers.ts` exports `handlers` (the app's endpoints as tests see them, empty at
first) and `src/mocks/server.ts` exports `setupServer(...handlers)` from `msw/node`. The folder
is `mocks/` and its alias `@mocks/*`, as in MSW's own docs: an alias named `@msw/*` captures
MSW's own `@msw/…` packages.

`jest-fixed-jsdom` is jsdom with Node's `fetch`, `Request`, `Response` and streams put in, which
MSW needs. If a later jsdom environment already has them, the plain `jsdom` environment may do:
the setup tests say.

## The setup tests

Write these before any other test. They are the requirements; if one fails, the setup is not
done. In `src/mocks/__tests__/testSetup.test.ts`:

```ts
import { http, HttpResponse } from "msw";

import { server } from "@mocks/server";

describe("the test environment", () => {
  it("answers fetch from an MSW handler", async () => {
    server.use(http.get("https://api.example.com/ping", () => HttpResponse.json({ ok: true })));

    const response = await fetch("https://api.example.com/ping");

    await expect(response.json()).resolves.toEqual({ ok: true });
  });

  it("refuses a request no handler answers", async () => {
    const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});

    await expect(fetch("https://api.example.com/unhandled")).rejects.toThrow();
    // MSW says so itself; without this, a real network failure would pass too.
    expect(consoleError).toHaveBeenCalledWith(expect.stringContaining("[MSW]"));
    consoleError.mockRestore();
  });

  // React builds a FormData from the <form> on every form action.
  it("reads a form's fields into FormData", () => {
    const form = document.createElement("form");
    form.innerHTML = '<input name="title" value="Hello">';

    expect(new FormData(form).get("title")).toBe("Hello");
  });
});
```

Then the two [guard tests](#guard-tests) and, once there are palettes, the
[Sass test](#sass-tests).

## Last needed

Fixes that earlier setups needed, newest first, each with what fails without it. Try the plain
setup first. When a fix turns out to be unneeded, or a new one is found, update this list.

| Fails | Fix | Last needed |
|---|---|---|
| Lint: `A require() style import is forbidden` in a `.js` Jest file | write the file as an ES module (`.mjs`, `import` / `export default`) | 2026-12-01 (ESLint 9 with Next 16's flat config) |
| "reads a form's fields into FormData": the field is `null` | a custom environment that restores jsdom's `FormData` (below) | 2026-12-01 (jest-fixed-jsdom 0.0.11, Jest 30) |
| Every test file that imports MSW fails to load: `Must use import to load ES Module: …/node_modules/<package>/…` (or `SyntaxError: Cannot use import statement`) | let Jest transform MSW and its ES-module-only dependencies (below). Run the tests again and add each package the error names until the files load | 2026-12-01 (MSW 3.0.8: `msw`, `@msw`, `@mswjs`, `rettime`, `until-async`, `@open-draft`, `cookie`) |
| Type check: `'onUnhandledRequest' does not exist` in `server.listen` | the option is `onUnhandledFrame` from MSW 3 on; MSW 2 calls it `onUnhandledRequest`. Either way, "refuses a request no handler answers" proves it took effect | 2026-12-01 (MSW 3.0.8) |
| `Could not locate module @msw/<name> mapped as …/src/msw/$1` | the alias `@msw/*` captures MSW's own packages: call the folder `mocks/` and the alias `@mocks/*` | 2026-12-01 (MSW 3.0.8) |
| MSW: `Request`, `Response`, `TextEncoder` or `MessagePort` is not defined | `testEnvironment: "jest-fixed-jsdom"` (hand-written polyfills failed one global at a time) | 2026-11 |
| `ERR_MODULE_NOT_FOUND` loading the Jest config | the config is `jest.config.mjs` and imports `next/jest.js`, with the extension | 2026-11 |

Letting MSW through to Jest's transform, in `jest.config.mjs`. `next/jest` writes its own
`transformIgnorePatterns`, so the list is replaced after it has run:

```js
// Packages that ship only ES modules, which Jest must transform; grow it from the errors.
const ESM_PACKAGES = ["msw", "@msw", "@mswjs", "rettime", "until-async", "@open-draft", "cookie"];

async function jestConfig() {
  const nextConfig = await createJestConfig(config)();
  nextConfig.transformIgnorePatterns = [
    `/node_modules/(?!(${ESM_PACKAGES.join("|")})/)`,
    "^.+\\.module\\.(css|sass|scss)$",
  ];
  return nextConfig;
}

export default jestConfig;
```

The `FormData` environment, as `jest.environment.mjs`, with `testEnvironment:
"<rootDir>/jest.environment.mjs"` in the config:

```js
import FixedJSDOMEnvironment from "jest-fixed-jsdom";

// Where jsdom keeps the classes it built for a window, whatever the window's globals now say.
const JSDOM_CLASSES = Symbol.for("[webidl2js] constructor registry");

/**
 * jest-fixed-jsdom swaps in Node's FormData so MSW can work, but Node's cannot read a <form>,
 * so no React form action is ever called. Put jsdom's back. Nothing sends FormData over fetch.
 */
class AppEnvironment extends FixedJSDOMEnvironment {
  constructor(...args) {
    super(...args);
    const domFormData = this.global[JSDOM_CLASSES]?.FormData;
    if (!domFormData) {
      throw new Error("jest.environment.mjs could not find jsdom's FormData; jsdom's internals may have changed.");
    }
    this.global.FormData = domFormData;
  }
}

export default AppEnvironment;
```

## Vitest instead

Either runner is fine. Under Vitest the same setup tests passed with none of the fixes above:
it loads ES modules as they are and keeps jsdom's `FormData`. Install, beside Testing Library
and MSW:

```bash
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/jest-dom @types/node@<the Node major in use>
```

`vitest.config.mts`:

```ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true }, // the aliases, read from tsconfig.json
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["**/__tests__/**/*.test.{ts,tsx}"],
    // CSS Modules keep their own class names, so `toHaveClass("button--ghost")` works.
    css: { modules: { classNameStrategy: "non-scoped" } },
  },
});
```

`vitest.setup.ts` is `jest.setup.ts` with `@testing-library/jest-dom/vitest` imported instead;
`tsconfig.json` adds `"types": ["vitest/globals"]`; the `test` script is `vitest run`. In tests,
`vi` replaces `jest` (`vi.spyOn`, `vi.mock`, `vi.fn`), and a file that needs Node starts with
`// @vitest-environment node`.

| Fails | Fix | Last needed |
|---|---|---|
| `npm install` refuses: `peerOptional @types/node@"^22.0.0 \|\| >=24.0.0" from vitest` | install `@types/node` for the Node major in use; `create-next-app` had pinned an older one | 2026-12-01 (Vitest 5.1, `@types/node` ^20) |
| `toHaveClass("button--ghost")`: received `_button--ghost_ee73f7` | `css.modules.classNameStrategy: "non-scoped"` | 2026-12-01 (Vitest 5.1) |

## Writing tests

- Component tests sit in the component's `__tests__/`. Utils, hooks, data and each server
  domain share one `__tests__/` per folder.
- Query the way a person would: by role and name, then by text. CSS Modules resolve to their
  class names under `next/jest`, so `toHaveClass("button--ghost")` checks a variant.
- A file that needs Node rather than a DOM (reading the source, compiling Sass, a server
  action) starts with `/** @jest-environment node */`.
- Build test data with `make*` helpers in `src/mocks/fixtures.ts`, one per type, with sensible
  defaults and overrides: `makeItem({ title: "…" })`. A fixture of a complicated shape names its
  ids at the top of the tests that use it.
- A component that reads a provider's hook is rendered inside the provider in its test. Mock
  `next/navigation` (`jest.mock("next/navigation", () => ({ useRouter: jest.fn() }))`) and
  assert on what `router.replace` was sent.
- Something with no DOM in jsdom (Web Audio, WebGL, a canvas scene) gets a fake installed by
  the test, or is mocked at its module and the test checks what surrounds it. A fake clock that
  only moves when the test moves it makes time-based behaviour testable.

## Server actions

- A component that calls a server action mocks the action module and asserts on the
  `FormData` the action received:
  `jest.mock("@server/items/actions", () => ({ saveItemAction: jest.fn() }))`.
- A save that gets no answer is a mocked action that rejects
  (`mockRejectedValue(new TypeError("Failed to fetch"))`). Assert on what is still in the fields
  as well as on the message: keeping what was typed is the half that breaks.
- A server action itself is tested with the session and the use cases mocked, to pin down who is
  refused. Such a file runs in the node environment and mocks `next/cache`, `next/navigation`,
  the session module and whatever would reach the database.
- A write of several statements is tested with `@server/db` mocked: the statements' order, the
  values each gets, and what the function returns when nothing matched. A test that counts the
  `$n` placeholders in each statement against the values it is handed catches mistakes before
  Postgres does.
- SQL itself is checked by running the app against a dev database.

## Guard tests

A guard test reads the source (or compiles the styles) and fails when a rule the type checker
can't see is broken. Each also checks that it found what it scans, so a moved folder can't make
it pass by looking at nothing.

| Guard | Fails when | Why |
|---|---|---|
| no value from a client file | a `"use client"` file has an `export const` | a server component importing it gets a client reference, not the value, silently |
| every form goes through the wrapper | a `<form action={somethingAction}>` appears, or `useActionState` is called outside the one hook that wraps it | a bare server action that gets no answer replaces the page with the error page and loses what was typed (see [lessons](lessons.md#forms-and-server-actions)) |
| the Sass test | a palette is unreadable, or theme ids differ between the styles and the TypeScript list | see below |

The first, as `src/data/__tests__/sharedValues.test.ts`:

```ts
/** @jest-environment node */
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const SRC = join(__dirname, "../..");

/** Every source file of the app that isn't a test. */
function listSources(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return entry.name === "__tests__" ? [] : listSources(path);
    return /\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

function isClientFile(text: string): boolean {
  return /^\s*["']use client["']/.test(text);
}

/** `export const NAME` lines of a file, as "path: NAME". */
function listExportedValues(path: string, text: string): string[] {
  return [...text.matchAll(/^export const (\w+)/gm)].map(([, name]) => `${relative(SRC, path)}: ${name}`);
}

describe("a value the server and the browser both read", () => {
  const sources = listSources(SRC).map((path) => ({ path, text: readFileSync(path, "utf8") }));

  it("is never exported from a client file", () => {
    const clientFiles = sources.filter(({ text }) => isClientFile(text));

    expect(clientFiles.flatMap(({ path, text }) => listExportedValues(path, text))).toEqual([]);
  });

  it("finds the files it is checking", () => {
    expect(sources.length).toBeGreaterThan(3);
    const sample = '"use client";\nexport const COOKIE = "c";\n';

    expect(isClientFile(sample)).toBe(true);
    expect(listExportedValues(join(SRC, "x.ts"), sample)).toEqual(["x.ts: COOKIE"]);
  });
});
```

The form guard is the same `listSources`, with two patterns: `/<form[^>]*\baction=\{\w+Action\}/`
expected nowhere, and `/\buseActionState\(/` expected only in the wrapper hook's file.

## Sass tests

Colours are checked by compiling the Sass, not by looking. In
`src/styles/__tests__/palettes.test.ts`, for the `$palettes` map described in
[coding style](coding-style.md#starting-styles):

```ts
/** @jest-environment node */
import path from "node:path";

import * as sass from "sass";

const STYLES = path.resolve(__dirname, "..");

type Palette = Record<string, string>;

/** Every palette in `_palettes.scss`, compiled by Sass, as `{ mode: { name: value } }`. */
function getPalettes(): Record<string, Palette> {
  const { css } = sass.compileString(
    `@use "palettes" as *;
     @each $mode, $palette in $palettes {
       .palette-#{$mode} { @each $name, $value in $palette { #{$name}: #{$value}; } }
     }`,
    { loadPaths: [STYLES] },
  );
  const palettes: Record<string, Palette> = {};
  for (const [, mode, block] of css.matchAll(/\.palette-([a-z]+)\s*\{([^}]*)\}/g)) {
    palettes[mode] = Object.fromEntries([...block.matchAll(/([\w-]+):\s*([^;]+);/g)].map(([, n, v]) => [n, v.trim()]));
  }
  return palettes;
}

function getLuminance(hex: string): number {
  const digits = hex.replace("#", "");
  const full = digits.length === 3 ? [...digits].map((d) => d + d).join("") : digits;
  const [red, green, blue] = [0, 2, 4]
    .map((start) => parseInt(full.slice(start, start + 2), 16) / 255)
    .map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function getContrast(a: string, b: string): number {
  const [light, dark] = [getLuminance(a), getLuminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Text colour, background, and the least contrast WCAG AA asks of the pair. */
const PAIRS: [string, string, number][] = [
  ["ink", "canvas", 7],
  ["ink", "surface", 7],
  ["ink-muted", "canvas", 4.5],
  ["ink-muted", "surface", 4.5],
  ["accent", "canvas", 4.5],
  ["accent", "surface", 4.5],
  ["accent-ink", "accent", 4.5],
];

describe("the palettes", () => {
  const palettes = getPalettes();

  it("has a light and a dark set with the same colours", () => {
    expect(Object.keys(palettes).sort()).toEqual(["dark", "light"]);
    expect(Object.keys(palettes.dark).sort()).toEqual(Object.keys(palettes.light).sort());
  });

  it.each(Object.keys(palettes).flatMap((mode) => PAIRS.map((pair) => [mode, ...pair] as const)))(
    "%s: %s on %s is readable",
    (mode, text, background, least) => {
      expect(getContrast(palettes[mode][text], palettes[mode][background])).toBeGreaterThanOrEqual(least);
    },
  );
});
```

Large display text needs only 3 to 1. When themes are chosen by id, the same test also checks
that the ids in the styles match the list in `src/data/`. Such a test once caught a green that
was too pale on two tinted pages.

## What jsdom can't show

Unit tests passing on each half prove nothing about the join. Check in a real browser:

- anything sticky (scroll a page taller than the window), focus and blur, layout at phone width
  (375 by 667) and desktop width;
- that something said to be remembered is remembered, by arriving at the plain address;
- a form's fields after a failed save (React resets fields after an action even when they are
  controlled, and jsdom tests pass);
- sound, the screen wake lock and anything else a phone does differently, on a real phone.

The ways to do that from an agent's browser tab are in
[lessons](lessons.md#checking-in-an-agents-browser).

## The checks

Five, all clean before a commit:

```bash
npm install
npm run lint        # eslint
npm run typecheck   # tsc --noEmit
npm test            # jest
npm run build       # next build
```

`npm run check` runs the middle three.
