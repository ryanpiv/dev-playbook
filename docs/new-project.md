# Starting a new project

A setup guide for an agent. It builds the project from the releases that are current on the day,
not from a copy, so nothing here names a version to install. Where a step has needed a fix
before, the fix is given with the date it was last needed; use it only if the step's check
fails.

Each step says how to check it is done. When a check fails in a new way, solve it, then add
what was learned to [lessons](lessons.md) or to "Last needed" in [testing](testing.md) in the
same piece of work.

## 1. Read first

- [ ] Read this playbook's [stack](stack.md), [coding style](coding-style.md),
      [testing](testing.md), [working with AI](working-with-ai.md) and [lessons](lessons.md).
- [ ] Read the owner's private cross-project notes if the agent can see them (the Cursor
      personal store, `cross-project-notes.md`). Ask the owner to paste them if not.
- [ ] Ask what the product is for and who uses it, if that hasn't been said.

## 2. Create the repo

- [ ] `gh repo create <name> --private` (private unless the owner says otherwise).
- [ ] Check the git identity is the GitHub no-reply address: `git config user.email`. If not,
      set it in the repo: `git config user.email "<id>+<user>@users.noreply.github.com"`.

## 3. Scaffold from the latest Next.js

```bash
npx create-next-app@latest <name> --ts --app --src-dir --eslint --no-tailwind \
  --import-alias "@/*" --use-npm --yes
```

`create-next-app` chooses the Next, React, ESLint and TypeScript versions that go together, so
take what it installs. Then, in the new folder:

- [ ] Read the Next.js docs bundled in `node_modules/next/dist/docs/` for anything this
      playbook's notes say about Next (routing files, `proxy`, caching). Where they disagree,
      the bundled docs are right; note the change in [lessons](lessons.md).
- [ ] Delete what the scaffold made that the conventions replace: `src/app/globals.css`,
      `src/app/page.module.css`, the unused SVGs in `public/`.
- [ ] Keep the marked block in the generated `AGENTS.md`. `next dev` writes it back if it is
      removed (seen 2026-12-01); the project's own lines go outside the markers.
- [ ] Check: `npm run dev` serves the page and `npm run build` passes.

## 4. Add the rest of the stack, at latest

```bash
npm install sass
npm install -D jest jest-environment-jsdom jest-fixed-jsdom @types/jest \
  @testing-library/react @testing-library/dom @testing-library/jest-dom \
  @testing-library/user-event msw
```

- [ ] Scripts in `package.json`: `"typecheck": "tsc --noEmit"`, `"test": "jest"`,
      `"test:watch": "jest --watch"`, `"check": "npm run lint && npm run typecheck && npm test"`.
- [ ] Check: `npm ls` shows no peer-dependency errors. If a package's latest release doesn't
      fit (a peer range, a major that Jest can't load), take the newest that does, and write
      down which and why in the project's `DECISIONS.md`.

## 5. Lay out the folders and aliases

- [ ] Create the folders from [coding style](coding-style.md#folder-layout) as each gets its
      first file: `components/`, `data/`, `utils/`, `mocks/`, `styles/` now; `hooks/` and
      `server/` when needed.
- [ ] Add the aliases from [coding style](coding-style.md#import-aliases) to `tsconfig.json`
      `paths`.
- [ ] Add the styles from [coding style](coding-style.md#starting-styles): `_index.scss`,
      `_tokens.scss`, `_mixins.scss`, `_palettes.scss` and `globals.scss`, imported from
      `src/app/layout.tsx`.
- [ ] Rewrite `src/app/page.tsx` as a thin route that composes one component (a
      `PageHeader` in its folder with `index.ts`, module and test) and reads its text from
      `src/data/`.
- [ ] Check: `npm run build` passes and the page shows in light and dark.

## 6. Set up the tests, proving each requirement

Follow [testing](testing.md#setting-it-up): write the Jest config, then the setup tests, then
run them. Each failing test points at a fix under "Last needed"; a test that passes without
its fix means the fix is no longer needed, so leave it out.

- [ ] `jest.config.mjs` and `jest.setup.ts` as described.
- [ ] The four setup tests pass: MSW answers `fetch`, an unhandled request is refused, a form
      reads into `FormData`, and the guard tests (no value exported from a client file, every
      palette readable) find their files and pass.
- [ ] A test for `PageHeader` and for any helper.
- [ ] Check: `npm run check` and `npm run build` both pass.

## 7. Docs from the first commit

- [ ] `ARCHITECTURE.md` from [`templates/ARCHITECTURE.md`](../templates/ARCHITECTURE.md),
      describing this project as it is, every statement checked against the code. Record the
      versions installed and any fix that was needed. Leave out sections that don't apply.
- [ ] `DECISIONS.md` from the template: the owner's goal under "Where this is going", any
      package held back and why.
- [ ] `README.md` from the template: what the product does, how to run it.
- [ ] `AGENTS.md`: the generated Next.js block, then the lines from
      [`templates/AGENTS.md`](../templates/AGENTS.md), including a link to this playbook's
      `docs/` rather than a copy of them.
- [ ] Add the project to the owner's private cross-project notes (one row in the projects
      table).

## 8. First commit, push and deploy

- [ ] `.gitignore` keeps `.env.example`: add `!.env.example` under `.env*`.
- [ ] Commit and `git push -u origin main`.
- [ ] Import the repo on Vercel with the Next.js defaults (`vercel link`, or the dashboard).
      Check the hosting terms if the project will be sold: the free plan has been
      non-commercial.
- [ ] Check: the production address serves the page.

## 9. Environment variables

- [ ] Each variable gets a line in `.env.example` (no value), a row under Settings in
      `ARCHITECTURE.md`, and is read once behind a function where it is used.
- [ ] Set it locally in `.env.local` and on Vercel (`vercel env add`). Never commit or print a
      value.
- [ ] Check: `git status` shows no `.env*` file other than `.env.example`.

## 10. Database, when the project needs one

- [ ] Create a Postgres database (Neon through the Vercel Marketplace, or directly), with a
      `dev` branch for local work and the main branch for production.
- [ ] Put the dev connection string in `.env.local` as `DATABASE_URL`, and the production one
      on Vercel.
- [ ] Add the driver (`@neondatabase/serverless`), a `src/server/db.ts` that is the only file
      talking to it (`one`, `many`, `run`), and `scripts/migrate.mjs`: statements appended at
      the end, each safe to run again.
- [ ] Decide whether the build runs the migration (fine for a prototype) and record it in
      `DECISIONS.md`.
- [ ] Add `src/server/<domain>/` with `actions.ts` as the boundary and use cases behind it
      (see [coding style](coding-style.md#server-layer)).
- [ ] Every script that touches the database prints the host it connected to.
- [ ] Check: `npm run migrate` twice in a row succeeds, and the dev server reads from it.

## 11. Sign-in, when the project needs it

- [ ] Choose between a provider and hand-written sign-in, and record the choice in
      `DECISIONS.md` with what was turned down.
- [ ] Every page, route handler and server action resolves the session itself
      (`requireUser()`). The request-intercepting file (`proxy.ts` in Next 16) protects
      nothing: at most it notes the address asked for.
- [ ] A rule about who may do what is one table in `src/data/permissions.ts`.
- [ ] Check: ask for a protected address directly while signed out, and as someone who may
      not see it.
