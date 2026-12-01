# For an agent

## Starting a new project from this playbook

1. Read, in order: [docs/stack.md](docs/stack.md), [docs/coding-style.md](docs/coding-style.md),
   [docs/testing.md](docs/testing.md), [docs/working-with-ai.md](docs/working-with-ai.md),
   [docs/lessons.md](docs/lessons.md).
2. Follow [docs/new-project.md](docs/new-project.md) step by step. Build from the latest
   releases; nothing here says which versions to install.
3. Write the project's docs from [`templates/`](templates/), describing the project as it is.
4. The owner's two standing rules are in [`rules/`](rules/): an `ARCHITECTURE.md` and a
   `DECISIONS.md` in every project, kept current.
5. When a step fails in a way the playbook doesn't describe, solve it, then add the fix to
   "Last needed" in `docs/testing.md`, "Last seen" in `docs/stack.md` or `docs/lessons.md`,
   with the date. When a listed fix turns out to be unneeded, say so there.

## Changing this playbook

- Read [ARCHITECTURE.md](ARCHITECTURE.md) and [DECISIONS.md](DECISIONS.md) first.
- **This repo is public.** No names, emails, logins, passwords, live URLs, hosting or database
  project names, business plans, client details or machine paths. Write a lesson as a general
  rule without naming the project it came from. Run `scripts/checkPrivacy.sh` (with the owner's
  denylist when you have it) before every push.
- **No versions as instructions.** A version appears only as a dated fact ("last seen",
  "last needed"), never as something to install.
- Keep `ARCHITECTURE.md` and `DECISIONS.md` true in the same commit.
- `rules/` holds the owner's rules verbatim; change them only when the owner changes them.
