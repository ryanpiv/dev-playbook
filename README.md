# Dev playbook

How a new web project of mine is set up and written, so an AI agent (or a person) starting one
doesn't have to work it out again: the stack, the coding style, the documentation rules, a
setup checklist, how I like to work with AI, the lessons from earlier projects, and a starter
project that already follows all of it.

## Start a project

Paste this into an agent, with the playbook's address or path filled in:

```text
Start a new project from my dev playbook at <playbook URL or path>. Read its AGENTS.md
first and follow docs/new-project.md step by step: copy starter/ as the new repo's root,
rename it, run the five checks, and write ARCHITECTURE.md, DECISIONS.md and README.md for
this project as it is. The project is: <one paragraph on what it is and who it is for>.
```

## What's here

| Path | What it is |
|---|---|
| [`AGENTS.md`](AGENTS.md) | what an agent reads, in what order, and what to copy |
| [`docs/stack.md`](docs/stack.md) | the stack and versions, and what is not used and why |
| [`docs/coding-style.md`](docs/coding-style.md) | folders, naming, components, server layer, styles, theming, aliases |
| [`docs/testing.md`](docs/testing.md) | Jest, Testing Library, MSW, the test environment, guard tests, Sass tests |
| [`docs/self-hosted.md`](docs/self-hosted.md) | the variant for a project on the owner's own server: workspaces, a worker, keys kept from the web app, one image |
| [`docs/new-project.md`](docs/new-project.md) | the setup checklist: repo, scaffold, docs, deploy, env vars, database |
| [`docs/working-with-ai.md`](docs/working-with-ai.md) | how choices are made and how work is reported |
| [`docs/lessons.md`](docs/lessons.md) | lessons from earlier projects, by topic, each a rule with its reason |
| [`rules/`](rules/) | my two Cursor user rules, ready to paste into Cursor's settings |
| [`templates/`](templates/) | skeletons of `AGENTS.md`, `ARCHITECTURE.md`, `DECISIONS.md` and `README.md` |
| [`starter/`](starter/) | a minimal Next.js App Router project that follows the conventions |

## The starter

```bash
cd starter
npm install
npm run dev        # http://localhost:3000
npm run check      # lint, type-check, tests
npm run build
```

## The rules

To use them in Cursor: Settings, Rules, add a user rule, and paste the contents of
[`rules/architecture-md.md`](rules/architecture-md.md), then do the same for
[`rules/decisions-md.md`](rules/decisions-md.md).
