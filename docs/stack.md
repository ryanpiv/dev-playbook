# Stack

What every new web project is built on, and what is left out on purpose. No versions: a new
project installs what is current (see [new project](new-project.md)) and records what it got in
its own `ARCHITECTURE.md`. A project's `ARCHITECTURE.md` is the authority once it exists.

## What is used

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js, App Router | Server components by default, server actions for writes. Scaffolded with `create-next-app@latest`, which picks the React, ESLint and TypeScript versions that go with it |
| Language | TypeScript, `strict` | `tsc --noEmit` is one of the checks |
| Styles | Sass + CSS Modules, BEM inside modules | Colours and anything themeable are CSS custom properties with Sass names over them |
| Tests | Jest through `next/jest`, Testing Library, MSW | Proven by the setup tests in [testing](testing.md#the-setup-tests) |
| Lint | ESLint with `eslint-config-next`, as the scaffold sets it up | |
| Hosting | Vercel | Push to `main` deploys; previews per branch |
| Database, when there is one | Postgres (Neon) through `@neondatabase/serverless`, plain SQL | Reached over HTTPS, one request per trip. See [lessons](lessons.md#databases) |
| Fonts, when chosen | `next/font/google` | Fetched at build and served from the site, so a reader's browser never contacts Google |

## What is not used, and why

| Left out | Why |
|---|---|
| Tailwind, global utility CSS | Markup stays readable and styles stay in one module per component. BEM in modules names the structure; mixins carry what repeats |
| An ORM | Plain SQL keeps every query visible and the dependency list short. Use cases are small functions over `one` / `many` / `run` |
| A client-side data library | Pages are server components that read on the server; writes are server actions. Nothing to cache in the browser |
| A CMS for content customers manage | Roles, privacy and per-customer settings belong in the app. A CMS fits staff publishing to readers (marketing, help pages), not customers governing their own content |
| A starter or template copied into projects | It pins versions and drifts behind each major release. Projects are built from the latest releases with [the setup guide](new-project.md) instead |
| A shared config package | It ties every project to one version of Next and Jest at a time |
| A monorepo, module federation, managed microfrontends | Each project is its own repo and its own Vercel project. Next apps are not installable packages, and managed microfrontends cost per project. Multi-zones (rewrites) stay possible later because a hub only stores a URL |
| Static export to another host | The free Vercel plan already costs nothing; a second host adds a second deploy pattern for no saving |

A new runtime dependency is a decision: record why in the project's `DECISIONS.md` and add it
to its Stack list.

## When it isn't on Vercel

A project that runs on the owner's own server, beside other services it reads from or acts on,
with background jobs and keys that must stay away from the internet-facing part, follows
[self-hosted.md](self-hosted.md): npm workspaces (web, worker, shared core, service clients),
Postgres in the stack through `pg`, a queue on the same Postgres, Vitest instead of Jest, and one
container image. The monorepo and hosting choices above are about Vercel projects; that variant
is the exception, with its reasons.

## Last seen

Facts about particular releases, kept so the next project knows what to look for. Each is
dated; check it rather than assume it.

- **2026-12-01:** `create-next-app@latest` gave Next 16.4, React 19.3, ESLint 9 and TypeScript
  5 although ESLint 10 and TypeScript 7 were out: take what it picks. It writes an `AGENTS.md`
  whose marked block `next dev` restores if removed.
- **2026-12-01:** Next 16 runs `dev` and `build` on Turbopack, has no `next lint` (the script is
  `eslint`), and renamed `middleware.ts` to `proxy.ts`.
- **2026-12-01:** Vitest 5.1 ran the setup, guard and Sass tests of a plain Next 16.4 app with
  MSW 3 and jsdom 29, needing none of Jest's fixes. Vite reads `tsconfig.json` paths itself, so
  `vite-tsconfig-paths` is no longer needed. See [testing](testing.md#vitest-instead).
- **2026-12-01:** typescript-eslint 8.74 accepted only TypeScript below 6.1, so TypeScript 7
  couldn't be linted. A self-hosted project ran TypeScript 6.0, ESLint 10, Vitest 5, MSW 3,
  jest-dom 8, Zod 4, pg-boss 12 and tsup 9 together.
- **2026-11:** Turbopack ignored `sassOptions.includePaths`, so modules import tokens by
  relative path.
- **2026-12-01:** MSW 3 ships only ES modules and renamed `onUnhandledRequest` to
  `onUnhandledFrame`. It runs under Jest once Jest is told to transform it; jsdom's `FormData`
  still has to be put back. See [testing](testing.md#last-needed).
- **2026-11:** MSW releases after 2.2.14 brought ESM-only dependencies that Jest couldn't load
  with `next/jest`'s defaults.
- **2026-11-06:** Vercel's free plan was for personal, non-commercial use, and paused a project
  rather than billing on overage. Anything sold needs a paid plan for that project.
