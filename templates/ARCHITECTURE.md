# Architecture

<!--
A skeleton. Fill each section from the code as it is, never from this template or from
memory, and delete every comment. Leave out a section that does not apply. Once the file is
long, keep the index below current.
-->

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
[components](#component-anatomy) · [routes](#routes) · [server code](#server-code) ·
[data model](#data-model) · [signing in](#signing-in) · [settings](#settings) ·
[styles](#styles) · [testing](#testing) · [where a new thing goes](#where-a-new-thing-goes) ·
[checking a change](#checking-a-change) · [temporary by design](#temporary-by-design)

## The system in one page

<!--
What runs where (app, database, storage, third parties). How a read travels and how a write
travels, as two short arrows-and-files diagrams naming the real files. Then a table of the
words the product uses where the code says something else.
-->

```text
reading   browser → app/**/page.tsx → src/server/<domain>/ → database → components → HTML
writing   form → src/server/<domain>/actions.ts → session, parse, permission → use case → revalidate
```

| People see | In the code |
|---|---|
| | |

## Rules that must not break

<!--
Numbered. Each rule with its reason and the file or test that enforces it. A change that
needs to break one is a decision for the owner, not a detail.
-->

1. **Rule.** Reason. Enforced by `path/to/test`.

## Stack

<!-- Framework and versions, styling, testing, database, hosting. Then what is deliberately
not used, with the reason. A new runtime dependency is a decision recorded in DECISIONS.md. -->

## Folder layout

```text
src/
  app/          # routes only
  components/   # PascalCase folders
  data/         # types, option lists, labels, constants
  hooks/        # React hooks
  utils/        # non-React helpers
  server/       # server-only code, one folder per domain
  mocks/        # test network handlers (MSW)
  styles/       # globals, tokens, mixins
```

## Casing and naming

<!-- The casing table, export style, the verb prefixes and what each promises, formatting. -->

## Component anatomy

<!-- The folder shape, BEM in modules, client component rules, and a table of shared
primitives with one line each. -->

## Routes

<!-- A table: address, file, what it is. What the root layout does. -->

## Server code

<!-- The domain folders. The boundary (actions.ts, route handlers) and the use cases, and
what each layer may do. How the session reaches a query. How the database is reached. -->

## Data model

<!-- A table: table, one row is, worth knowing. How the schema changes (where migrations
live, how they run, what must stay compatible with the release before). Columns left behind
on purpose. -->

## Signing in

<!-- Who can sign in and how, how a session is kept, what protects what. -->

## Settings

<!-- A table: variable, where it is set, what it does. What is kept on the device (cookies,
localStorage keys). -->

## Styles

<!-- The one import line, the tokens and mixins, how theming works, and the rules the mixins
exist to keep. -->

## Testing

<!-- Where tests live, how to query, how to mock actions and the network, the test
environment, the guard tests and what each holds. -->

## Where a new thing goes

| Adding | Goes in | And also |
|---|---|---|
| | | |

## Checking a change

1. `npm run check` and `npm run build` pass.
2. Look at it in a browser, at phone and desktop width.
3. If the change made a line here, in README.md or DECISIONS.md untrue, fix it in the same
   commit.

## Temporary by design

<!-- Shortcuts that are fine today and wrong later, each with what it will become. Don't
deepen one without saying so. -->
