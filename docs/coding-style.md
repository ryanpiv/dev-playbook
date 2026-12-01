# Coding style

How code is written in every project, whatever versions it runs. A project's own
`ARCHITECTURE.md` records where it differs and why.

In this file: [folders](#folder-layout) · [naming](#naming) · [components](#component-anatomy) ·
[client components](#client-components) · [routes](#routes) · [server layer](#server-layer) ·
[data modules](#types-and-data-modules) · [styles](#styles) · [theming](#theming) ·
[starting styles](#starting-styles) · [import aliases](#import-aliases) · [rules of thumb](#rules-of-thumb)

## Folder layout

Everything is under `src/`. Config files stay at the repo root next to it.

```text
src/
  app/          # Next.js routes only, kept thin
  components/   # React components, one PascalCase folder each
  data/         # types, option lists, labels, limits, shared constants
  hooks/        # React hooks
  utils/        # non-React helpers, safe on server and client
  server/       # server-only code, one folder per domain
  mocks/        # for tests: MSW handlers, server, fixtures
  styles/       # globals, tokens, mixins, theme blocks
scripts/        # plain Node: migrate, seed, backup
```

`src/app/` exists only because Next.js requires it. The folder is named `data`, not `config`
or `constants`: it holds content and shared values.

## Naming

| Kind | Case | Example |
|---|---|---|
| React components (folders and `.tsx`) | PascalCase | `PageHeader/PageHeader.tsx` |
| Everything else | camelCase | `formatDate.ts`, `_tokens.scss`, `useDisclosure.ts` |
| Constants that are data | UPPER_SNAKE | `MAX_ITEMS`, `STATUS_LABELS` |

Components are named function exports (`export function PageHeader`), never default exports,
except where Next.js requires one (`page.tsx`, `layout.tsx`, `error.tsx`).

The verb is the contract, on the client and the server alike:

| Prefix | Job | Example |
|---|---|---|
| `get*` | read or compute a value, including database reads | `getItem`, `getFormValues` |
| `create*` / `update*` / `delete*` | database writes | `createItem`, `updateMemberRole` |
| `build*` | assemble a structure | `buildFeedUrl` |
| `format*` | turn a value into text for display | `formatDate`, `formatCount` |
| `parse*` | turn untrusted input into a typed shape | `parseItemForm`, `parseQuery` |
| `is*` / `has*` / `can*` | booleans | `isMember`, `canEdit` |
| `handle*` / `on*` | internal event handler / callback prop | `handleCopy`, `onClose` |
| `*Action` | server action | `saveItemAction` |

Formatting: 2 spaces, double quotes, semicolons.

## Component anatomy

```text
ComponentName/
  index.ts                     # barrel re-export: the public surface
  ComponentName.tsx
  ComponentName.module.scss
  __tests__/ComponentName.test.tsx
  SubPart.tsx                  # internal pieces, NOT re-exported from index.ts
  __mocks__/                   # only when a test needs one
```

- BEM inside modules is for structure and readability: `.pageHeader`, `.pageHeader__title`,
  `.button--ghost`. Read them as `styles.pageHeader__title` and `styles["button--ghost"]`, and
  join with a tiny `cx` helper in `src/utils/cx.ts`:

  ```ts
  /** Join truthy class names. `cx("a", cond && "b", undefined)` → `"a b"`. */
  export function cx(...classes: Array<string | false | null | undefined>): string {
    return classes.filter(Boolean).join(" ");
  }
  ```
- A component over about 120 lines is split: hooks for behaviour, subcomponents for markup,
  pure functions for logic. A subcomponent a second component needs moves to its own folder.
- A large component groups its internals in subfolders by role (`hooks/`, `controls/`,
  `scene/`) rather than a flat list of a dozen files.
- Shared primitives (`Page`, `PageHeader`, `Section`, `Panel`, `Button`, `Field`,
  `EmptyState`) get a row in the project's `ARCHITECTURE.md`, one line each.

## Client components

- A client component (`"use client"`) is the smallest piece that needs the browser. It takes
  plain props, and may import server actions but nothing else from `src/server/`.
- **A client file exports components and hooks, never a value.** A server component that
  imports a constant from a `"use client"` file gets a client reference, not the value, with no
  error. A value both sides read goes in `src/data/`. A guard test enforces it (see
  [testing](testing.md#guard-tests)).
- Client state shared by several components goes in a provider with its hook (`FeedProvider`
  / `useFeed`). What the server already rendered is passed through as `ReactNode` props, not
  re-rendered in the browser.
- Anything remembered on the device (`localStorage`, cookies read in the browser) is read in
  an effect after the first paint, so server and browser render the same thing first, and
  every read and write is wrapped in `try`: storage can be switched off.
- Things that open and shut use one `useDisclosure` hook that gives the button
  `aria-expanded` / `aria-controls` and the panel its `id` and `hidden`. A panel with
  `display: flex` or `grid` needs `&[hidden] { display: none; }`.

## Routes

`src/app/**/page.tsx` does three things: resolve the session (when there is one), read
through `src/server/`, and compose components. No SQL, no markup beyond composition, no
styles beyond a small route-level module when a page needs one class.

Ask for everything a page needs at once: after the session, start every read together with
`Promise.all`. An `await` between two reads that don't depend on each other is a second trip
to the database. A page that needs several reads and a rule about them is a use case in
`src/server/`, not logic in the route.

## Server layer

```text
src/server/
  db.ts                 # the only file that talks to the driver: one, many, run
  auth/                 # sessions, passwords, sign-in actions
  <domain>/
    <domain>.ts         # use cases: SQL and domain rules, typed arguments
    actions.ts          # the boundary: "use server"
    __tests__/
```

| Layer | Role |
|---|---|
| Boundary (`actions.ts`, `app/**/route.ts`) | resolve the session, parse and validate input, check permissions, call a use case, revalidate or redirect |
| Use case (the other files in a domain) | SQL and domain rules. Takes typed arguments, never a `FormData` |

- Authorize on the server even when the UI hid the control.
- Anything scoped to a tenant (an account, a team, a workspace) takes the tenant's id from the
  session, never from a form or an address.
- **Who may do what is one table** (`src/data/permissions.ts`: each permission and the roles
  that hold it) asked through one `can(user, permission)` helper. Nothing compares a role's
  name inline. A new rule is a line in the table and a `can` call at the boundary.
- Validate at the boundary, then trust internal calls.
- Expected failures return a `FormState` (`{ error }`) with a message safe to show; unexpected
  ones throw.
- Schema changes go in one migration script, appended at the end, safe to run again, and
  harmless to the release before (see [lessons](lessons.md#databases)).

## Types and data modules

Types, option lists, labels and limits live together in `src/data/`, so routes, forms and the
server read the same source. An option list is an object or array exported once, with its
type derived from it:

```ts
export const STATUSES = ["draft", "live", "archived"] as const;
export type Status = (typeof STATUSES)[number];
export const STATUS_LABELS: Record<Status, string> = { draft: "Draft", live: "Live", archived: "Archived" };
```

Utils (`src/utils/`), hooks (`src/hooks/`) and data (`src/data/`) are flat camelCase files,
each folder with one shared `__tests__/`. Utils are framework-free and safe on both sides;
hooks are React-only.

## Styles

- **One import per module**, by relative path, because Turbopack ignores
  `sassOptions.includePaths`:

  ```scss
  @use "../../styles" as *;   // src/styles/_index.scss forwards tokens and mixins
  ```

- Modules use Sass names (`$color-ink`, `$space-4`, `$font-body`), never a hex colour, a font
  name, a pixel radius or a border written out. Say what a thing is, not how it looks today.
- **A heading's size is `--fs`, never `font-size`.** `globals.scss` sets
  `font-size: calc(var(--fs) * var(--display-scale, 1))` on `h1`–`h3`, so one value can scale
  every heading later (a display typeface that is meant to be big).
- Add a mixin the second time a pattern appears, not the first, and list it in
  `ARCHITECTURE.md`. Mixins that contain a nested rule or media query go after a rule's own
  declarations; to set something after one, wrap it in `& { … }`.
- Layout is desktop first, with `respond-down($bp)` for phones.
- Focus is the ring from `globals.scss`; a component may add to it, never remove it.
- A button's hover is `&:hover:not(:disabled)`, inside `@media (hover: hover)` so a tap on a
  phone doesn't leave it stuck on. Every control has hover, pressed (`:active`), focus and
  disabled states from its first version; a `control` mixin carries the shared part. Text for
  screen readers only uses a `visually-hidden` mixin, not `display: none`. Small things to press
  get a `hit-area` mixin that extends where a tap lands without changing the look.
- Nothing between `<html>` and a sticky element sets `overflow` to anything but `clip` (see
  [lessons](lessons.md#css)).

## Theming

When anything about the look can change at runtime (light and dark, or a look a customer
chooses):

- Each part that can change (colour, typeface, corners) is an attribute on `<html>`
  (`data-color="…"`, `data-type="…"`), and each choice is a block of custom properties under
  `[data-color="id"]`. The selectors don't name `:root`, so a sample element carrying the
  attribute draws itself with the real styles.
- `_tokens.scss` gives each custom property a Sass name (`$color-accent: var(--color-accent)`).
  A new palette is a new block of values; no component changes.
- Store only ids from a list in code, never a colour or CSS. A missing value means the
  original.
- Ids in Sass maps are quoted (`"tomato": (…)`); a bare colour name can be minified into a hex
  value inside a selector.
- Every block sets every property, with `initial` for "not used", or a nested sample inherits
  the page's value.
- A test compiles the Sass and checks the ids against the list in TypeScript and every
  palette's contrast against WCAG AA (see [testing](testing.md#sass-tests)).

## Starting styles

What `src/styles/` holds in a new project before its own look is designed. The values are
placeholders; the shape is the convention.

| File | Holds |
|---|---|
| `_palettes.scss` | `$palettes`: a `"light"` and a `"dark"` map with the same keys (`"canvas"`, `"surface"`, `"ink"`, `"ink-muted"`, `"accent"`, `"accent-ink"`, `"border"`), keys quoted |
| `globals.scss` | writes the light palette as `--color-*` on `:root` and the dark one under `@media (prefers-color-scheme: dark)`; the box-sizing reset; body font and colours; headings sized by `--fs`; links; the focus ring on `:focus-visible` |
| `_tokens.scss` | a Sass name over each custom property (`$color-ink: var(--color-ink)`), `$font-body` and `$font-mono` (the system stacks until a typeface is chosen), spacing `$space-1` to `$space-7` in rem, radii, `$bp-md`, `$content-max` |
| `_mixins.scss` | `page-container`, `respond-down($bp)`, `eyebrow`, `focus-ring`; more only when a pattern appears a second time |
| `_index.scss` | `@forward "tokens"; @forward "mixins";` |

`globals.scss` writes a palette with a mixin over the map:

```scss
@use "sass:map";
@use "palettes" as *;

@mixin palette($mode) {
  @each $name, $value in map.get($palettes, $mode) {
    --color-#{$name}: #{$value};
  }
}

:root {
  @include palette("light");
  color-scheme: light dark;
}

@media (prefers-color-scheme: dark) {
  :root {
    @include palette("dark");
  }
}
```

The palettes test in [testing](testing.md#sass-tests) holds both sets to WCAG AA from the first
commit. A reader's own light-or-dark switch later moves the blocks under `[data-theme]` on
`<html>`, as in [theming](#theming).

## Import aliases

Set in `tsconfig.json` `paths` and mirrored in `jest.config.mjs` `moduleNameMapper`:

| Alias | Folder |
|---|---|
| `@/*` | `src/*` |
| `@components/*` | `src/components/*` |
| `@utils/*` | `src/utils/*` |
| `@data/*` | `src/data/*` |
| `@hooks/*` | `src/hooks/*` |
| `@styles/*` | `src/styles/*` |
| `@mocks/*` | `src/mocks/*` |
| `@server/*` | `src/server/*` |

An alias never takes the name of an npm scope a dependency uses: `@msw/*` once captured MSW's
own `@msw/…` packages and broke every test.

Plain Node scripts (`scripts/*.mjs`) don't know the aliases: a file they import keeps its
imports to packages and relative paths.

## Rules of thumb

- **DRY, but concretely.** Repeated JSX becomes a component, repeated Sass a mixin, repeated
  strings and limits data.
- **Smaller is better.** A file does one thing.
- **Named constants over magic numbers**, each with one definition and one comment.
- **One model, not one-offs.** When the same kind of rule shows up in several places, give it
  one home that everything asks (the permission table, one SQL condition for visibility).
- **Comments explain why, not the next line.**
