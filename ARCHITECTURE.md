# Architecture

What this repo is, how its pieces fit, the rules that must not break, and how to change it.
For whoever changes it next, a person or an AI agent. [README.md](README.md) says what it is
for and how to use it; [DECISIONS.md](DECISIONS.md) says why it is this way.

**Keep this file true.** A change that makes a line here wrong fixes that line in the same
commit. Where the repo and this file disagree, the repo is right and this file has a bug.

## The system in one page

A public repo of Markdown and one shell script. Nothing is deployed and no package is
installed here. An agent starting a new project reads it and builds the project from the
latest releases.

```text
reading   agent → AGENTS.md → docs/*.md → docs/new-project.md (the setup guide)
            → create-next-app@latest → conventions → setup tests → docs from templates/
learning  a step fails in a new way → the agent fixes it in the project
            → adds a dated line to docs/testing.md ("Last needed"), docs/stack.md ("Last seen")
              or docs/lessons.md
writing   a change here → scripts/checkPrivacy.sh → push to main
            → GitHub Actions runs the privacy check again (.github/workflows/check.yml)
```

| Word | Means |
|---|---|
| the owner | the person whose conventions these are. Never named in the repo |
| the setup guide | `docs/new-project.md` |
| the setup tests | the tests in `docs/testing.md` that prove a new project's test setup works on the versions it got |
| last needed / last seen | dated facts about particular releases, to check rather than assume |
| the templates | `templates/`, skeletons of the four project docs |

## Rules that must not break

1. **Nothing personal.** No names (the owner's, family, clients, demo people), emails, logins,
   passwords, live URLs, hosting or database project names, business plans, client details or
   machine paths. A lesson is a general rule that doesn't name the project it came from; what
   can't be made general stays in the owner's private notes. `scripts/checkPrivacy.sh` checks
   the generic patterns; the owner's denylist (kept outside the repo) checks names.
2. **No version is an instruction.** The setup guide installs whatever is current. A version appears
   only in a dated fact, so the playbook never drifts behind a release.
3. **Every fix comes with what fails without it.** "Last needed" says the symptom, the fix and
   the date, so an agent can tell whether it still applies.
4. **`rules/` is verbatim.** The two files are the owner's Cursor user rules exactly; they
   change only when the owner changes the rules.
5. **Code in the docs is version-free in shape.** Snippets use only stable APIs (Node's `fs`,
   Sass's `compileString`, Testing Library queries); anything tied to a release's internals is
   under "Last needed".

## Folder layout

```text
README.md, AGENTS.md            # for the owner; for an agent
ARCHITECTURE.md, DECISIONS.md   # about this repo
docs/                           # new-project, stack, coding-style, testing, self-hosted,
                                # working-with-ai, lessons
rules/                          # architecture-md.md, decisions-md.md (verbatim)
templates/                      # AGENTS.md, ARCHITECTURE.md, DECISIONS.md, README.md skeletons
scripts/checkPrivacy.sh         # the privacy check
.github/workflows/check.yml     # CI: the privacy check
```

## Naming

`docs/` and `rules/` files are lower case with hyphens (`new-project.md`), as Markdown docs
usually are. Script files are camelCase (`checkPrivacy.sh`), as in every project. The four
project docs are upper case (`ARCHITECTURE.md`) wherever they appear.

## Where a new thing goes

| Adding | Goes in | And also |
|---|---|---|
| a lesson that transfers | `docs/lessons.md`, under its topic, as a rule and its reason | the privacy check |
| a convention for projects that aren't on Vercel | `docs/self-hosted.md` | `docs/stack.md` if it changes a choice there |
| a convention | `docs/coding-style.md` or `docs/testing.md` | a step in the setup guide if a new project must do something |
| a fix a setup needed | "Last needed" in `docs/testing.md`: symptom, fix, date | |
| a fact about a release | "Last seen" in `docs/stack.md`, dated | |
| a change to the stack | `docs/stack.md`, and the setup guide's install step | `DECISIONS.md` |
| a setup step | `docs/new-project.md`, with how to check it is done | |
| a working preference | `docs/working-with-ai.md` | |
| a section the rules ask for | the matching file in `templates/` | |
| a link | only to documentation of the tools used | the allowlist in `checkPrivacy.sh` if it is a new site |
| a term that must never appear | the owner's denylist, outside the repo | never in the repo |

## Checking a change

1. `scripts/checkPrivacy.sh <denylist>` passes. Without the denylist it checks only emails,
   `.test` addresses, machine paths, private network addresses, Vercel and Neon hosts, and
   links outside the allowlist.
2. Links between docs resolve (anchors are GitHub's: lower case, punctuation dropped, spaces to
   hyphens).
3. A change to the setup guide or a snippet is tried once in a scratch project built from the latest
   releases, and its five checks pass (`npm install`, `npm run lint`, `npm run typecheck`,
   `npm test`, `npm run build`).
4. If the change made a line in this file or `DECISIONS.md` untrue, fix it in the same commit.

## Temporary by design

- **No licence.** Until one is chosen, the repo is all rights reserved; see DECISIONS.md.
- **Nothing checks the setup guide against new releases between projects.** It is found out when
  the next project is started, by its setup tests.
