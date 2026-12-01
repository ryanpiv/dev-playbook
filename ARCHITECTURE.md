# Architecture

What this repo is, how its pieces fit, the rules that must not break, and how to change it.
For whoever changes it next, a person or an AI agent. [README.md](README.md) says what it is
for and how to use it; [DECISIONS.md](DECISIONS.md) says why it is this way.

**Keep this file true.** A change that makes a line here wrong fixes that line in the same
commit. Where the repo and this file disagree, the repo is right and this file has a bug.

## The system in one page

A public repo of Markdown and one small Next.js project. Nothing is deployed. It is read by an
agent starting a new project, which copies `starter/` and follows `docs/`.

```text
reading   agent → AGENTS.md → docs/*.md → docs/new-project.md (checklist)
            → copies starter/ to the new repo → edits the starter's docs for that project
writing   a change here → scripts/checkPrivacy.sh and the starter's five checks
            → push to main → GitHub Actions runs both again (.github/workflows/check.yml)
```

| Word | Means |
|---|---|
| the owner | the person whose conventions these are. Never named in the repo |
| the starter | `starter/`, the project a new repo is copied from |
| the templates | `templates/`, skeletons used for sections the starter's docs don't have |
| the five checks | from `starter/`: `npm install`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` |

## Rules that must not break

1. **Nothing personal.** No names (the owner's, family, clients, demo people), emails, logins,
   passwords, live URLs, hosting or database project names, business plans, client details or
   machine paths. A lesson is a general rule that doesn't name the project it came from; what
   can't be made general stays in the owner's private notes. `scripts/checkPrivacy.sh` checks
   the generic patterns; the owner's denylist (kept outside the repo) checks names.
2. **The starter passes the five checks.** CI runs them on every push to `main`.
3. **`rules/` is verbatim.** The two files are the owner's Cursor user rules exactly; they
   change only when the owner changes the rules.
4. **The starter's docs describe the starter as it is.** `starter/ARCHITECTURE.md` is checked
   against the starter's code like any project's; the templates hold only headings and
   guidance.

## Folder layout

```text
README.md, AGENTS.md            # for the owner; for an agent
ARCHITECTURE.md, DECISIONS.md   # about this repo
docs/                           # stack, coding-style, testing, self-hosted, new-project,
                                # working-with-ai, lessons
rules/                          # architecture-md.md, decisions-md.md (verbatim)
templates/                      # AGENTS.md, ARCHITECTURE.md, DECISIONS.md, README.md skeletons
starter/                        # the Next.js project, with its own filled-in docs
scripts/checkPrivacy.sh         # the privacy check
.github/workflows/check.yml     # CI: privacy check, then the starter's checks on Node 22
```

The starter's own layout and conventions are in [`starter/ARCHITECTURE.md`](starter/ARCHITECTURE.md).

## Naming

`docs/` and `rules/` files are lower-case with hyphens (`new-project.md`), as Markdown docs
usually are. Script files are camelCase (`checkPrivacy.sh`), as in every project. The four
project docs are upper case (`ARCHITECTURE.md`) wherever they appear.

## Where a new thing goes

| Adding | Goes in | And also |
|---|---|---|
| a lesson that transfers | `docs/lessons.md`, under its topic, as a rule and its reason | the privacy check |
| a convention for projects that aren't on Vercel | `docs/self-hosted.md` | `docs/stack.md` if it changes a choice there |
| a convention | `docs/coding-style.md` or `docs/testing.md` | the starter, if it shows the convention; `starter/ARCHITECTURE.md` |
| a change to the stack or a version | `docs/stack.md` and `starter/package.json` | the five checks; `starter/DECISIONS.md` if a version is held back |
| a setup step | `docs/new-project.md`, with how to check it is done | |
| a working preference | `docs/working-with-ai.md` | |
| a section the rules ask for | the matching file in `templates/` | |
| a link | only to documentation of the tools used | the allowlist in `checkPrivacy.sh` if it is a new site |
| a term that must never appear | the owner's denylist, outside the repo | never in the repo |

## Checking a change

1. `scripts/checkPrivacy.sh <denylist>` passes. Without the denylist it checks only emails,
   `.test` addresses, machine paths, private network addresses, Vercel and Neon hosts, and
   links outside the allowlist.
2. If `starter/` changed: the five checks pass from `starter/`.
3. Links between docs resolve (anchors are GitHub's: lower case, punctuation dropped, spaces
   to hyphens).
4. If the change made a line in this file, `DECISIONS.md` or a starter doc untrue, fix it in
   the same commit.

## Temporary by design

- **No licence.** Until one is chosen, the repo is all rights reserved; see DECISIONS.md.
- **The starter has no database, sign-in or server code.** `docs/new-project.md` steps 8 and 9
  describe adding them; the starter shows only the folders' aliases.
