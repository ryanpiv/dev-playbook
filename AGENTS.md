# For an agent

## Starting a new project from this playbook

1. Read, in order: [docs/stack.md](docs/stack.md), [docs/coding-style.md](docs/coding-style.md),
   [docs/testing.md](docs/testing.md), [docs/working-with-ai.md](docs/working-with-ai.md),
   [docs/lessons.md](docs/lessons.md).
2. Follow [docs/new-project.md](docs/new-project.md) step by step.
3. Copy [`starter/`](starter/) as the new repo's root (it carries its own filled-in
   `ARCHITECTURE.md`, `DECISIONS.md`, `README.md` and `AGENTS.md`). Use
   [`templates/`](templates/) only for sections the starter's files don't have.
4. The owner's two standing rules are in [`rules/`](rules/): an `ARCHITECTURE.md` and a
   `DECISIONS.md` in every project, kept current.

## Changing this playbook

- Read [ARCHITECTURE.md](ARCHITECTURE.md) and [DECISIONS.md](DECISIONS.md) first.
- **This repo is public.** No names, emails, logins, passwords, live URLs, hosting or database
  project names, business plans, client details or machine paths. Write a lesson as a general
  rule without naming the project it came from. Run `scripts/checkPrivacy.sh` (with the owner's
  denylist when you have it) before every push.
- **The starter must pass all five checks** before a commit: from `starter/`, `npm install`,
  `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
- Keep `ARCHITECTURE.md`, `DECISIONS.md` and the starter's own docs true in the same commit.
- `rules/` holds the owner's rules verbatim; change them only when the owner changes them.
