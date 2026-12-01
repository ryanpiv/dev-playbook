# Stack

What every new web project starts on, the versions the [starter](../starter/) pins, and what
is left out on purpose. A project's own `ARCHITECTURE.md` is the authority once it exists;
this is the starting point.

## What is used

| Layer | Choice | Version in the starter | Notes |
|---|---|---|---|
| Framework | Next.js, App Router | 16.4.6 | Turbopack is the default for `dev` and `build`. Server components by default, server actions for writes |
| UI | React | 19.3.1 | `useActionState` for forms, through a wrapper (see [lessons](lessons.md#forms-and-server-actions)) |
| Language | TypeScript, `strict` | 5.9 | `tsc --noEmit` is one of the checks |
| Styles | Sass + CSS Modules, BEM inside modules | sass 1.108 | Colours and anything themeable are CSS custom properties with Sass names over them |
| Tests | Jest through `next/jest`, Testing Library, MSW | jest 30, msw **2.2.14** (pinned) | Test environment: `jest-fixed-jsdom` with jsdom's `FormData` restored |
| Lint | ESLint flat config with `eslint-config-next` | eslint 9 | `next lint` is gone in Next 16; the script is `eslint` |
| Runtime | Node | 20.9 or newer | Next 16's floor. `--env-file-if-exists` (for scripts that read `.env.local`) needs 22.18 |
| Hosting | Vercel | | Push to `main` deploys; previews per branch |
| Database, when there is one | Postgres (Neon) through `@neondatabase/serverless`, plain SQL | | Reached over HTTPS, one request per trip. See [lessons](lessons.md#databases) |
| Fonts, when chosen | `next/font/google` | | Fetched at build and served from the site, so a reader's browser never contacts Google |

## What is not used, and why

| Left out | Why |
|---|---|
| Tailwind, global utility CSS | Markup stays readable and styles stay in one module per component. BEM in modules names the structure; mixins carry what repeats |
| An ORM | Plain SQL keeps every query visible and the dependency list short. Use cases are small functions over `one` / `many` / `run` |
| A client-side data library | Pages are server components that read on the server; writes are server actions. Nothing to cache in the browser |
| A CMS for content customers manage | Roles, privacy and per-customer settings belong in the app. A CMS fits staff publishing to readers (marketing, help pages), not customers governing their own content |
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

## Versions held back

New majors existed on 2026-12-01 that the starter does not use yet: TypeScript 7, ESLint 10,
`@testing-library/jest-dom` 8, MSW 3. Each is untried with this setup. ESLint 10, jest-dom 8 and
MSW 3 have since been verified together with TypeScript 6.0 under Vitest in a self-hosted project
(see [self-hosted.md](self-hosted.md#stack-differences)), not yet under the starter's Jest.
TypeScript 7 waits for typescript-eslint, whose peer range ended below 6.1 on 2026-12-01. Move one at a time and
run all five checks after each. MSW in particular: every release after 2.2.14 pulls in
ESM-only dependencies that Jest cannot load without switching Jest to ESM mode or moving to
Vitest.

## Hosting terms to check

Vercel's free plan is for personal, non-commercial use, and it pauses a project rather than
billing on overage. Anything sold needs a paid plan for that project. Check the current terms
before relying on this (last checked 2026-11-06).
