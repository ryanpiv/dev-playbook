# Dev playbook

How a new web project of mine is set up and written, so an AI agent (or a person) starting one
doesn't have to work it out again: the stack, the coding style, the documentation rules, a
setup guide, how I like to work with AI, and the lessons from earlier projects.

It holds no project and pins no versions. A new project is built from the releases that are
current that day, following the setup guide, and its tests show what has changed since the
last one.

## Start a project

Paste this into an agent, with the playbook's address or path filled in:

```text
Start a new project from my dev playbook at <playbook URL or path>. Read its AGENTS.md
first and follow docs/new-project.md step by step, building from the latest releases. When
a step's check fails in a new way, solve it and add what you learned to the playbook. The
project is: <one paragraph on what it is and who it is for>.
```

## What's here

| Path | What it is |
|---|---|
| [`AGENTS.md`](AGENTS.md) | what an agent reads, in what order |
| [`docs/new-project.md`](docs/new-project.md) | the setup guide: scaffold from latest, apply the conventions, prove the setup, write the docs, deploy |
| [`docs/stack.md`](docs/stack.md) | the stack, what is not used and why, and dated facts about recent releases |
| [`docs/coding-style.md`](docs/coding-style.md) | folders, naming, components, server layer, styles, theming, aliases |
| [`docs/testing.md`](docs/testing.md) | the test setup with Jest or Vitest, the setup tests that prove it, fixes last needed, guard and Sass tests |
| [`docs/self-hosted.md`](docs/self-hosted.md) | the variant for a project on the owner's own server: workspaces, a worker, keys kept from the web app, one image |
| [`docs/working-with-ai.md`](docs/working-with-ai.md) | how choices are made and how work is reported |
| [`docs/lessons.md`](docs/lessons.md) | lessons from earlier projects, by topic, each a rule with its reason |
| [`rules/`](rules/) | my two Cursor user rules, ready to paste into Cursor's settings |
| [`templates/`](templates/) | skeletons of `AGENTS.md`, `ARCHITECTURE.md`, `DECISIONS.md` and `README.md` |

## The rules

To use them in Cursor: Settings, Rules, add a user rule, and paste the contents of
[`rules/architecture-md.md`](rules/architecture-md.md), then do the same for
[`rules/decisions-md.md`](rules/decisions-md.md).
