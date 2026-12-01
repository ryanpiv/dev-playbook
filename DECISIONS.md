# Decisions

What this repo is meant to be, what has been chosen and why, and what is open.
[ARCHITECTURE.md](ARCHITECTURE.md) says how it is laid out; [README.md](README.md) says how to
use it.

Each entry has a date and a mark: **Decided** (the owner chose it), **Proposed** (an agent
recommended it and the owner has not confirmed), **Open** (nobody has decided). When a decision
is reversed, change its entry and say what replaced it. Never record secrets or personal data.

## Where this is going

- **Decided, 2026-12-01.** When the owner starts a new project, an agent reads this repo and
  knows the stack, the coding style, the documentation rules, the setup and how the owner works
  with AI, so nothing has to be worked out again.
- **Decided, 2026-12-01. The playbook doesn't care which version of Next.js or any package is
  current.** It holds docs and agent instructions; an agent builds each new project from the
  latest releases and adapts to what has changed. The owner doesn't want a template that drifts
  behind major Next.js versions or depends on pinned package versions.

## Decided

- **The repo is public** (2026-12-01).
- **Jest or Vitest, either is fine** (2026-12-01). The owner sees no issue with either. Jest
  through `next/jest` is what `docs/testing.md` sets up first; Vitest is documented beside it and
  is what the self-hosted variant uses.
- **The scrub rule** (2026-12-01). The repo contains no personal or identifying information:
  no names (the owner's, family, clients), emails, demo logins, passwords, live URLs, hosting or
  database project names, business plans, client details, or machine paths. Lessons are written
  as general rules without naming the project they came from; whatever can't be made general
  stays in the owner's private Cursor store. Before a push, the whole repo is searched for names,
  emails, URLs, `.test` addresses, `/Users/`, `vercel.app`, `neon` and project names.
- **No starter project; a setup guide and setup tests instead** (2026-12-01). Replaces the pinned
  `starter/` the repo first shipped with (a Next.js project with its own lockfile, checked in
  CI). The owner chose to delete it rather than keep it as a dated example.
  `docs/new-project.md` scaffolds with `create-next-app@latest`, adds the rest of the stack at
  latest, and proves the test setup with tests written first (MSW answers fetch, an unhandled
  request is refused, a form reads into FormData, the guard tests). A fix earlier setups needed
  is offered, dated, only when its test fails. Version facts are dated "last seen" notes.
  The code that was in the starter and doesn't depend on a release (guard tests, the Sass
  palette test, `cx`, the palette mixin) is kept as snippets in the docs.
- **No weekly build from latest in CI** (2026-12-01). Chosen by the owner over a scheduled job
  that would follow the setup guide and open an issue when a setup test fails. Breakage is found when
  the next project is started. Worth adding if projects start rarely and a broken setup guide costs
  a session.
- **Existing projects are left alone for now, and later each gets a full migration to the
  playbook, one at a time** (2026-12-01), when it is next worked on. Nothing in another repo
  changes as part of work on this one.
- **The layout** (2026-12-01): `README.md`, `AGENTS.md`, `docs/` (new project, stack, coding
  style, testing, working with AI, lessons), `rules/` (the two user rules, verbatim) and
  `templates/` (skeletons of the four project docs). As the owner laid it out, without the
  `starter/` it first had.

## Proposed

- **Projects read the docs by reference; nothing is shared as a package** (2026-12-01). Each
  project's `AGENTS.md` links this playbook's `docs/` rather than copying them. Turned down:
  - *A shared npm package of config* (Jest environment, ESLint and Jest config, guard-test
    helpers). It ties every project to one Next and Jest version at a time, which the
    version-free direction rules out.
  - *A shared Sass or component library.* Each project's look is its own; only the method is
    shared.
  - *Git submodules or a monorepo.* Submodules are easy to leave stale; a monorepo was turned
    down for these projects already (one repo and one Vercel project each).
  - *A GitHub template repo, or `create-next-app --example` from a folder here.* Both copy a
    fixed set of files, which is the drift the owner wants to avoid.
- **The privacy check is a script plus a denylist kept outside the repo** (2026-12-01).
  `scripts/checkPrivacy.sh` checks generic patterns and runs in CI. A list of the names to catch
  can't be committed, since it would publish them, so it is a file the owner keeps privately and
  passes to the script. Turned down: listing the names in the script (publishes them) and relying
  on a manual search before each push (forgotten the first time it matters).

- **A self-hosted variant is a document** (2026-12-01).
  `docs/self-hosted.md` describes how a project changes when it runs on the owner's own server
  with a worker and keys for other services: npm workspaces, the web app holding no third-party
  keys (an internal service with allowlisted calls, and a command queue, in a worker), Postgres
  through `pg`, a queue on Postgres, Vitest, one image. It came from the first project built that
  way. Turned down: a starter for it (the owner decided against starters, above), and changing
  the default (Vercel projects need none of it, and the monorepo decision stands for them). If a
  second project uses it, its setup steps may earn a section of `docs/new-project.md`.
- **Lessons from that project are added as general rules** (2026-12-01): long lists, signing in
  with another service, email, logs and shared channels, self-hosting, and additions to CSS,
  databases, tooling and checking in a browser.
- **The privacy check also refuses private network addresses** (2026-12-01); test fixtures use the
  documentation range `192.0.2.0/24` and `example.com` subdomains.

- **Make Vitest the default runner** (2026-12-01). On the latest releases it passed the setup
  tests with no fixes, where Jest needed a hand-grown list of packages to transform and a custom
  environment for `FormData`; fewer fixes is less to go stale. Against it: `next/jest` is
  maintained by Next.js itself and handles CSS Modules without configuration. Neither runs
  `async` server components. Not acted on: the owner is happy with either, so this waits until
  the next project chooses.

## Open

- **A licence.** Without one the repo is public but all rights reserved. MIT would let anyone
  reuse the snippets, but needs a copyright holder's name, which the scrub rule keeps out; a
  licence that names no one (such as the Unlicense or 0BSD) avoids that.

## Facts that shape choices

- **`create-next-app` takes every choice as a flag** (`--ts --app --src-dir --eslint
  --no-tailwind --import-alias --use-npm --yes`), so the setup guide's scaffold runs without
  prompts. It picks compatible versions of Next, React, ESLint and TypeScript itself (checked
  2026-12-01: ESLint 9 and TypeScript 5 while 10 and 7 were out).
- **`create-next-app --example` accepts a folder of a GitHub repo** (checked 2026-12-01). Not
  used, since nothing here is a project to copy.
- **The setup tests do catch a missing fix:** under a plain `jest-fixed-jsdom` environment the
  FormData test failed, and passed with the restored-FormData environment (2026-12-01).
- **The setup guide was run end to end from the latest releases** (2026-12-01: Next 16.4, React
  19.3, Jest 30, MSW 3.0, jest-dom 8). Lint, type check, tests and build all passed once three
  MSW 3 fixes were added to [testing, last needed](docs/testing.md#last-needed): let Jest
  transform MSW's ES-module-only packages, rename the `@msw/*` alias (it captured MSW's own
  `@msw/…` packages) to `@mocks/*`, and use `onUnhandledFrame` for `onUnhandledRequest`.
- **A setup test can pass for the wrong reason:** "refuses a request no handler answers" kept
  passing after MSW 3 dropped the old option name, because the real network request failed
  instead. It now also checks MSW's own message, which MSW 2 and 3 both print (2026-12-01).
- **Vitest needs fewer fixes than Jest on the latest releases** (2026-12-01: Vitest 5.1, jsdom 29,
  MSW 3.0, Next 16.4): the three setup tests, a Node test reading the source and a Sass compile
  passed with only two settings (class names of CSS Modules, the tsconfig aliases) and a current
  `@types/node`.
