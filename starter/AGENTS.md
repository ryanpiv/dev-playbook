# Working in this repo

- Read [ARCHITECTURE.md](ARCHITECTURE.md) before writing code and follow it. Read
  [DECISIONS.md](DECISIONS.md) before proposing a design. [README.md](README.md) says what the
  product does and how to run it.
- Keep all three true. A change that makes a line in one of them wrong fixes that line in the
  same commit. Add to DECISIONS.md in the same piece of work when a direction is stated, a
  choice is made, a shaping fact is found or a question is left open.
- This is Next.js 16. Its APIs differ from older versions: read the guide in
  `node_modules/next/dist/docs/` before writing Next-specific code, and heed deprecation
  notices.
- Commands: `npm run dev`, `npm run check` (lint, type-check, tests), `npm run build`. All
  pass before a commit.
- New components and helpers come with tests.
- Every finished feature ends its report with how to try it: numbered steps saying where to
  go, what to press and what should be seen, with anything that could not be checked (a real
  phone, a sound, another browser) first.
- Never commit `.env*` files other than `.env.example`, and never print their contents.
