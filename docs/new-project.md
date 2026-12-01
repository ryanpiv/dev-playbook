# Starting a new project

A checklist, in order. Each step says how to check it is done.

## 1. Read first

- [ ] Read this playbook's [`AGENTS.md`](../AGENTS.md), then [stack](stack.md),
      [coding style](coding-style.md), [testing](testing.md),
      [working with AI](working-with-ai.md) and [lessons](lessons.md).
- [ ] Read the owner's private cross-project notes, if the agent can see them (the Cursor
      personal store, `cross-project-notes.md`). Ask the owner to paste them if not.
- [ ] Ask what the product is for and who uses it, if that hasn't been said. Write the answer
      under "Where this is going" in `DECISIONS.md` in step 4.

## 2. Create the repo

- [ ] Create the GitHub repo (private unless the owner says otherwise):
      `gh repo create <name> --private`.
- [ ] Set the git identity in it to the GitHub no-reply address if the global one isn't:
      `git config user.email "<id>+<user>@users.noreply.github.com"`.
      Check: `git config user.email`.

## 3. Scaffold from the starter

- [ ] Copy [`starter/`](../starter/) into a new folder with `create-next-app`, which accepts
      a folder of a GitHub repo as its example:
      `npx create-next-app@latest <name> --example "<playbook GitHub URL>/tree/main/starter"`.
      From a local copy of the playbook instead:
      `rsync -a --exclude node_modules --exclude .next --exclude '*.tsbuildinfo' <playbook>/starter/ <repo>/`.
- [ ] Rename it: `name` in `package.json`, `SITE` in `src/data/site.ts`, the title of
      `README.md`. Delete `STARTER_FEATURES` and the list on the home page once there is
      something real to show.
- [ ] Update the pinned versions if newer ones are out: `npm outdated`. Move majors one at a
      time (see [stack](stack.md#versions-held-back)).
- [ ] Run the five checks: `npm install`, `npm run lint`, `npm run typecheck`, `npm test`,
      `npm run build`. All pass.

## 4. Docs from the first commit

- [ ] `ARCHITECTURE.md`: the starter's is filled in for the starter. Edit it to describe this
      project as it is; every statement checked against the code. Sections that don't apply are
      left out; new ones come from [`templates/ARCHITECTURE.md`](../templates/ARCHITECTURE.md).
- [ ] `DECISIONS.md`: write the owner's goal under "Where this is going", and any choice already
      made, with what was turned down.
- [ ] `README.md`: what the product does and how to run it.
- [ ] `AGENTS.md`: keep it short. Add the project's hard rules (privacy, how it ships), and a
      line linking the playbook's `docs/` for the conventions and lessons, rather than copying
      them in.
- [ ] Add the project to the owner's private cross-project notes (one row in the projects table).

## 5. First commit and push

- [ ] Commit: `git add -A && git commit -m "Start from the dev playbook's starter"`.
- [ ] Push: `git push -u origin main`.

## 6. Deploy

- [ ] Import the repo on Vercel with the Next.js defaults (`vercel link`, or the dashboard).
- [ ] Check the hosting terms if the project will be sold: the free plan is non-commercial.
- [ ] Add a domain if there is one, and point DNS at Vercel.
- [ ] Check: the production URL serves the home page.

## 7. Environment variables

- [ ] Each variable gets a line in `.env.example` (no value), a row under Settings in
      `ARCHITECTURE.md`, and is read once behind a function where it is used.
- [ ] Set it locally in `.env.local` (git-ignored) and on Vercel (`vercel env add`). Never commit
      or print a value.
- [ ] Check: `git status` shows no `.env*` file other than `.env.example`.

## 8. Database, when the project needs one

- [ ] Create a Postgres database (Neon through the Vercel Marketplace, or directly), with a `dev`
      branch for local work and the main branch for production.
- [ ] Put the dev connection string in `.env.local` as `DATABASE_URL`, and the production one on
      Vercel.
- [ ] Add `@neondatabase/serverless`, a `src/server/db.ts` that is the only file talking to the
      driver (`one`, `many`, `run`), and `scripts/migrate.mjs`: statements appended at the end,
      each safe to run again.
- [ ] Decide whether the build runs the migration (fine for a prototype) and record it in
      `DECISIONS.md`.
- [ ] Add `src/server/<domain>/` with `actions.ts` as the boundary and use cases behind it (see
      [coding style](coding-style.md#server-layer)).
- [ ] Every script that touches the database prints the host it connected to.
- [ ] Check: `npm run migrate` twice in a row succeeds, and the dev server reads from it.

## 9. Sign-in, when the project needs it

- [ ] Choose between a provider and hand-written sign-in, and record the choice in
      `DECISIONS.md` with what was turned down.
- [ ] Every page, route handler and server action resolves the session itself
      (`requireUser()`). Middleware (`proxy.ts` in Next 16) protects nothing: it may note the
      address asked for, and that is all.
- [ ] A rule about who may do what is one table in `src/data/permissions.ts`.
- [ ] Check: ask for a protected address directly while signed out, and as someone who may not
      see it.
