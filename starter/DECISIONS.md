# Decisions

What this product is meant to become, what has been chosen and why, what was turned down, and
what is still open. [ARCHITECTURE.md](ARCHITECTURE.md) says how the code is written and
[README.md](README.md) says what the product does today; this file says why, so the next
choice is made in line with the earlier ones.

Read it before proposing a design. Add to it in the same piece of work when the owner states a
direction, when a choice is made between options, when a fact is found that will shape later
choices, or when a question is left open. Each entry has a date and one of three marks:

- **Decided**: the owner chose it.
- **Proposed**: recommended by an agent, not yet confirmed by the owner.
- **Open**: nobody has decided.

When a decision is reversed, change its entry and say what replaced it. Never record secrets
or personal data here.

## Where this is going

- **Open.** What the product is for, who uses it, and whether it will be sold. Write the
  owner's own words here once they are said.

## Decided

- **Conventions come from the dev playbook** (the date of the first commit): Next.js App
  Router with TypeScript on Vercel, Sass modules with BEM, the component folder anatomy, Jest
  with Testing Library and MSW, and an ARCHITECTURE.md and DECISIONS.md kept current.

## Proposed

- **Versions held back on purpose** (2026-12-01): TypeScript 5.9 rather than 7, ESLint 9
  rather than 10, jest-dom 6 rather than 8, MSW pinned at 2.2.14. Each newer one is a new
  major release not yet tried with this setup. Move one at a time, with `npm run check` and
  `npm run build` passing after each.

## Open

- Hosting plan: a free plan may be non-commercial. Check the current terms before anything
  is sold.

## Facts that shape choices

- **MSW after 2.2.14 brings ESM-only dependencies that Jest can't load**, so it is pinned.
