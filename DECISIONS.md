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

## Decided

- **The repo is public** (2026-12-01).
- **The scrub rule** (2026-12-01). The repo contains no personal or identifying information:
  no names (the owner's, family, clients), emails, demo logins, passwords, live URLs, hosting or
  database project names, business plans, client details, or machine paths. Lessons are written
  as general rules without naming the project they came from; whatever can't be made general
  stays in the owner's private Cursor store. Before a push, the whole repo is searched for names,
  emails, URLs, `.test` addresses, `/Users/`, `vercel.app`, `neon` and project names.
- **The layout** (2026-12-01): `README.md`, `AGENTS.md`, `docs/` (stack, coding style, testing,
  new project, working with AI, lessons), `rules/` (the two user rules, verbatim), `templates/`
  (skeletons of the four project docs) and `starter/` (a project that passes the five checks,
  with its docs filled in for it). As the owner laid it out.

- **Existing projects are left alone for now, and later each gets a full migration to the
  playbook, one at a time** (2026-12-01), when it is next worked on. Nothing in another repo
  changes as part of work on this one.

## Proposed

- **The privacy check is a script plus a denylist kept outside the repo** (2026-12-01).
  `scripts/checkPrivacy.sh` checks generic patterns and runs in CI. A list of the names to catch
  can't be committed, since it would publish them, so it is a file the owner keeps privately and
  passes to the script. Turned down: listing the names in the script (publishes them) and relying
  on a manual search before each push (forgotten the first time it matters).
- **CI runs the privacy check and the starter's five checks** on every push to `main`
  (2026-12-01), so the starter can't rot while nobody is starting a project.
- **The starter's test environment is an ES module, `jest.environment.mjs`** (2026-12-01). The
  same file as CommonJS fails ESLint's `no-require-imports` in the Next 16 flat config; Jest
  loads the `.mjs` one without other changes.
- **The starter drops the `transformIgnorePatterns` override** earlier projects carry
  (2026-12-01). With MSW pinned at 2.2.14 the tests pass without it.
- **Versions held back in the starter** (2026-12-01): TypeScript 5.9 (7 is out), ESLint 9 (10 is
  out), jest-dom 6 (8 is out), MSW 2.2.14 (3 is out). Next 16.4.6 and React 19.3.1 are the latest.
  Tried and true first: each newer major is untried with this setup.
- **The starter loads no web font** and follows the system for light and dark (2026-12-01). Both
  are choices a real project makes; the starter shows where they go.

- **Projects copy the starter and read the docs by reference; no shared package yet**
  (2026-12-01). The owner asked whether other repos should copy files or depend on a module.
  Recommended: a new project starts from `starter/` through `create-next-app --example`; the
  docs and lessons are not copied but linked from each project's `AGENTS.md`; when an agent
  works in an existing project it compares that project's config files with the starter's and
  brings over what changed. Turned down for now:
  - *An npm package of shared config* (Jest environment, ESLint and Jest config, guard-test
    helpers). It would tie every project to one Next and Jest version at a time, or make the
    package support several, and adds publishing and versioning for what is about five small
    files. Worth it once three or more live projects share a file that has had to change twice.
    The Jest environment and the guard-test helpers would be the first to move.
  - *A shared Sass or component library.* Each project's look is its own; only the method is
    shared.
  - *Git submodules or a monorepo.* Submodules are easy to leave stale; a monorepo was turned
    down for these projects already (one repo and one Vercel project each).
  - *A GitHub template repo.* It copies the whole repo, playbook docs included, not `starter/`.

- **A self-hosted variant is a document, not a second starter** (2026-12-01).
  `docs/self-hosted.md` describes how a project changes when it runs on the owner's own server
  with a worker and keys for other services: npm workspaces, the web app holding no third-party
  keys (an internal service with allowlisted calls, and a command queue, in a worker), Postgres
  through `pg`, a queue on Postgres, Vitest, one image. It came from the first project built that
  way. Turned down for now: a second starter folder for it (one project uses it; a starter is
  worth it at the second), and changing the default starter (Vercel projects don't need any of
  it, and the monorepo decision above stands for them).
- **Lessons from that project are added as general rules** (2026-12-01): long lists, signing in
  with another service, email, logs and shared channels, self-hosting, and additions to CSS,
  databases, tooling and checking in a browser.
- **The privacy check also refuses private network addresses** (2026-12-01); test fixtures use the
  documentation range `192.0.2.0/24` and `example.com` subdomains.

## Open

- **A licence.** Without one the repo is public but all rights reserved. MIT would let anyone
  reuse the starter, but needs a copyright holder's name, which the scrub rule keeps out; a
  licence that names no one (such as the Unlicense or 0BSD) avoids that.

## Facts that shape choices

- **On 2026-12-01 typescript-eslint 8.74 accepted TypeScript below 6.1**, so TypeScript 7 can't be
  linted yet. TypeScript 6.0, ESLint 10, Vitest 5, MSW 3 and jest-dom 8 passed together in a
  self-hosted project.

- **On 2026-12-01 the latest releases were** Next 16.4.6, React 19.3.1, TypeScript 7.0.2,
  ESLint 10.16.0, MSW 3.0.8. `eslint-config-next` 16.4.6 asks for ESLint 9 or newer.
- **Next 16 runs `next build` and `next dev` on Turbopack, has no `next lint`, and calls
  middleware `proxy`** (the docs bundled in `next/dist/docs/`).
- **`create-next-app --example` takes a folder of a GitHub repo**: run against
  `…/dev-playbook/tree/main/starter` it copied the starter alone, docs included (checked
  2026-12-01).
- **A plain `jest-fixed-jsdom` environment breaks React form actions:** the starter's FormData
  test fails under it and passes under `jest.environment.mjs` (checked 2026-12-01).
