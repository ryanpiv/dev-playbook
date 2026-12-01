# The self-hosted variant

How a project changes when it runs on the owner's own server instead of Vercel: beside other
services it reads from or acts on, with jobs that run on a schedule, and with credentials for
those services that must never reach the internet-facing part. Everything in
[coding-style.md](coding-style.md), [testing.md](testing.md) and [lessons.md](lessons.md)
still applies; this file says only what is different and why.

Use it when at least two of these are true: the app runs next to other services on a private
network; it needs background jobs or a queue; it holds keys for other services that can change
or delete things. Otherwise follow [new-project.md](new-project.md) as usual.

In this file: [the shape](#the-shape) · [rules that come with it](#rules-that-come-with-it) ·
[stack differences](#stack-differences) · [repo layout](#repo-layout) ·
[the credential boundary](#the-credential-boundary) · [database](#database) ·
[jobs and the queue](#jobs-and-the-queue) · [settings and logs](#settings-and-logs) ·
[containers](#containers) · [testing](#testing) · [ci](#ci) · [naming additions](#naming-additions)

## The shape

One stack of containers built from **one image**, each started differently:

```text
Stack
├─ web       Next.js: pages, server actions, route handlers     internet-facing, no third-party keys
├─ worker    scheduled jobs, the queue, an internal service     holds the keys, on the private network
├─ db        Postgres                                            private to the stack
├─ migrate   runs the migrations once, then exits               everything else waits for it
└─ ops       optional: jobs that control other containers       the only one with that access
```

```text
browser ──► web ──► worker's internal service (allowlisted calls) ──► the other services
             └────► db (the app's own data and the queue)
worker / ops ── schedules and queued commands ──► the other services
```

They are separate containers so each restarts and reports health on its own, and so whatever
holds keys or controls containers is apart from what faces the internet. They are one stack so
they are deployed and updated together.

## Rules that come with it

1. **The web app holds no third-party credentials.** It is not on the network where the other
   services live. It reaches them only through the worker's internal service. Many services'
   keys are full access (no read-only keys), so whatever holds them can change or delete
   things even if the code only reads.
2. **Other services are reached through their official APIs**, never through their database
   files.
3. **Only what a feature shows leaves the worker, in its smallest form.** Each internal call's
   output schema lists the fields; anything else is dropped before the answer is sent.
4. **Changes to other services go through a command queue.** The web app adds a command of a
   known type; the worker parses it again, checks the role itself, runs it once and records the
   outcome.
5. **Nothing that identifies a person reaches a log or a shared channel** (a chat webhook, an
   alert). Use an anonymous ref: a short salted hash of the person's id.

## Stack differences

| Default | Self-hosted | Why |
|---|---|---|
| One Next.js app | npm workspaces: `apps/web`, `apps/worker`, `packages/core`, `packages/sources` | The worker and the site share the domain code, and the web app must be unable to import the clients that hold keys |
| Neon over HTTPS, statements batched per tick | Postgres in the stack through `pg`, a connection pool | No per-trip cost to batch away; real transactions on one connection |
| Jest through `next/jest` | Vitest | The packages are ES modules; Vitest runs them as they are, where Jest needs a list of packages to transform ([testing](testing.md#last-needed)). Its API is Jest's (`vi` for `jest`) |
| Server actions only | plus a queue (pg-boss on the same Postgres) | Retries, schedules and "run once" that survive restarts |
| Hand-written `parse*` | `parse*` with Zod inside | One schema gives the runtime check and the type, and also checks settings at start and describes internal calls |
| Push to `main` deploys | Push runs CI and builds the image; the server pulls a release | Nothing deploys itself onto the owner's machine |

Install each at latest, as [new-project.md](new-project.md) does. What last worked together is
in [stack, last seen](stack.md#last-seen).

## Repo layout

```text
apps/
  web/          # the src/ layout from coding-style.md, unchanged
  worker/       # src/main.ts (jobs + internal service), src/migrate.ts (one-shot), tsup.config.ts
packages/
  core/         # log, db + migrations, env, permissions, internal calls, queue, module definitions
    migrations/ # NNNN_what_it_does.sql
  sources/      # one client per outside service; imported only by the worker
docker/         # Dockerfile (one image), compose.example.yml
```

- **Packages are consumed as source.** Their `exports` point at `src/*.ts`. Next.js compiles them
  (`transpilePackages`), tsup bundles them into the worker, Vitest reads them. Nothing in
  `packages/` is built ahead, so there is no build order to keep.
- **The worker is one bundle per entry** (`noExternal: [/.*/]`), so its part of the image has no
  `node_modules`. Mark a driver's optional native addon external (`pg-native`) and add a
  `createRequire` banner for packages that still `require`.
- The web app keeps every alias from [coding style](coding-style.md#import-aliases).

## The credential boundary

- **A lint rule** (`no-restricted-imports` for `apps/web/**`) refuses an import of the sources
  package, and **a guard test** fails if one appears, or if the web app's settings shape lists
  a key for another service.
- **Each internal call is defined once in `core`**: a name (`module.action`), an input schema, an
  output schema, the permission it needs (or none), a rate limit. The web app's client parses
  the answer with the output schema; the worker parses the request with the input schema.
- **The worker's internal service**, per request: compare the shared token in constant time;
  refuse an unregistered call; parse the input; **look the caller's role up itself** from the
  member id, never from the request; check the permission and a per-call, per-caller rate
  limit; parse its own answer with the output schema; answer a handler's error with a generic
  message and log the detail.
- **Commands** are defined the same way (name, payload schema, permission, an hourly limit per
  person) and are the only way the web app gets anything changed elsewhere.
- **Modules** declare which process runs them and which services they need; a definition that
  needs container control anywhere but the ops process is refused.

## Database

- `db.ts` keeps the shape from [coding style](coding-style.md) (`one`, `many`, `run`, `runTogether`) over a pool and adds
  `inTransaction(async (tx) => …)` for work that reads before it writes.
- **Migrations** are `NNNN_what_it_does.sql`, applied in order, each in its own transaction,
  recorded with a checksum so editing an applied file stops the run. Two containers starting at
  once must be safe: see [lessons](lessons.md#databases) on advisory locks with a pool.
- **A one-shot migrate container** runs them; the worker and web wait for it to finish
  (`depends_on: condition: service_completed_successfully`). A release never serves against an
  old schema, and nothing races.
- Slow statements are logged with the statement's first line, never its values.

## Jobs and the queue

- One wrapper over the queue library (`start`, `stop`, `schedule`, `work`, `send`), so the rest
  of the code doesn't depend on its shape.
- Every scheduled job runs through one function that records when it last ran and last
  succeeded, and its last error (redacted), in a `job_state` table. Monitoring and a status page
  read it to say when a job has stopped. A failed job rethrows so the queue retries it.
- A heartbeat job that only touches the database proves the queue, the schedule and the
  database work end to end, and gives monitoring something to alert on.

## Settings and logs

- **Settings are parsed once at start** with Zod. A missing or malformed setting stops the
  process with the *names* of what is wrong, never their values.
- **Each container gets only its own settings.** The web app's shape is the whole list of what
  it may be given.
- **Logs are one JSON object per line** on stdout, for whatever collects the containers' logs.
  The logger redacts email addresses, long secret-looking strings and secret query values from
  every message and string field as a last line of defence.

## Containers

- **Non-root, read-only root filesystem with a `tmpfs` for `/tmp`, all capabilities dropped,
  `no-new-privileges`, memory and process limits, log size limits.** Nothing in this shape needs
  more.
- **Next.js `output: "standalone"`** for the web app; copy `.next/static` and `public` beside it.
- **Health checks that don't depend on anything else.** The web app's health route says only that
  it is up; a health check that waits on the worker turns a worker restart into a web restart.
- **The worker shuts down on `SIGTERM`**: stop the internal service, stop the queue gracefully,
  close the pool, exit 0.
- **The web app is published only on the loopback address** of the host, and reached through
  whatever the owner uses to publish sites; it is never on the services' network.

## Testing

- **One Vitest run from the root**, with `test.projects` listing the workspaces; each workspace's
  own config says `node` or `jsdom`. A file that needs Node in the web project starts with
  `// @vitest-environment node`.
- **Tests that need Postgres read `TEST_DATABASE_URL`** and are skipped without it
  (`describe.skipIf`). Each file creates its own schema (`options=-c search_path=…` on the
  connection string) and drops it after, so files never share tables.
- **Test the internal service over real HTTP** on port 0: a wrong token, an unknown call, bad
  input, an extra field, a role claimed in the request, the rate limit, a handler error that must
  not leak its message, and an output field the call doesn't list.
- **Fixtures use reserved names**: `example.com` addresses and the documentation network
  `192.0.2.0/24`, so the privacy check passes and nothing real is implied.
- **The [setup tests](testing.md#the-setup-tests) come first here too**, in the web project,
  with `vi` for `jest`.

## CI

Three jobs: the privacy check; the checks (`format:check`, `lint`, `typecheck` in every
workspace, `test` with a Postgres service and `TEST_DATABASE_URL`); then the image build, which
also runs `next build`. Publishing the image is a separate decision.

## Naming additions

| Prefix | Job | Example |
|---|---|---|
| `queue*` | add a command for the worker | `queueRemoval` |
| `sync*` | a job that refreshes something from another service | `syncMembers` |
