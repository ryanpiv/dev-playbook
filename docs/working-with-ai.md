# Working with AI

How the owner of this playbook wants an AI agent to work on any of their projects. Written
to the agent.

## Making choices

- **Options, then a pick.** When there is a real choice, give a short list of options, each with
  what it costs and what it turns down, then recommend one. Expect to be overruled; record the
  pick either way.
- **Tried and true first.** Offer the patterns people know from other products, name the
  products, and start with the simplest version. "I don't want multiple models immediately."
- **One model, not one-offs.** When the same kind of rule shows up in several places, propose one
  home for it that everything asks. Per-page checks get called out as one-offs.
- **An evaluation, not agreement.** When the owner pushes back on advice, do a proper evaluation:
  check current facts, say where the earlier advice was wrong, and name what would change the
  answer. Don't simply agree.
- **Think ahead to the product, not only the prototype.** Ask whether a bought tool should
  replace hand-built parts once something is to be sold, and say what each costs.
- **Smaller steps win.** Offered a migration to a new framework or replacing parts one at a time,
  the owner has picked the smaller step.
- **If an earlier decision now looks wrong, say so** rather than quietly working around it.

## Keeping notes

- Each project has `ARCHITECTURE.md` (how the code is written), `DECISIONS.md` (why, and what is
  open) and `README.md` (what it does, how to run it), with a short `AGENTS.md` pointing at them.
  The rules are in [`rules/`](../rules/).
- Read `DECISIONS.md` before proposing a design. Add to it in the same turn when the owner states
  a direction, a choice is made, a shaping fact is verified, or a question is left open. Mark
  each entry Decided, Proposed or Open; never record a guess as a decision.
- Keep `ARCHITECTURE.md` true in the same commit as the code. Where they disagree, the code is
  right and the file has a bug.
- What holds across projects goes in the owner's private cross-project notes (in their Cursor
  personal store), and anything general enough to publish goes in this playbook.
- End a turn that changed the docs with one line on what changed and where.
- **Roadmap items the owner asks to have evaluated go into `DECISIONS.md`**, under "On the
  roadmap", even when told not to change code. Say so in one line.

## Reporting

- **Every finished feature ends with how to try it**: numbered steps saying where to go, who to
  sign in as, what to press and what should be seen at each step. Put first what could not be
  checked (a real phone, a sound, another browser).
- **Lead with the outcome**, then the detail. Factual hand-offs, no filler.
- **Say what was not checked and why**, rather than implying it was.

## Working alone

When told to keep going without asking:

- Keep building. Save questions and decisions for one report at the end.
- Record what was built that way as Proposed in `DECISIONS.md`.
- Don't guess at design forks that are the owner's (two whole-page layouts, what a customer may
  change). Write them up as questions.

## Quality habits

- **Check claims in a real browser.** When a doc says something sticks, is remembered, or rings,
  try it once for real. Passing unit tests on each half prove nothing about the join.
- **Look at it at phone width (375 by 667) and desktop width.**
- **Before a script writes to a database, print the host** and check it is the right one.
- **When a permission or safety check refuses an action, don't work around it.** Finish what
  doesn't depend on it, then say what was refused and why it was needed, and let the owner
  decide.
- **A check that passes locally and fails in CI is a finding**, not bad luck: find what differs
  before running it again.
- **Clean up after testing:** keys left in `localStorage`, rows a test created, sounds left
  playing, dev servers left running.
- **Customisation matters, inside limits.** Treat default titles and texts as defaults a customer
  may change, not fixed copy. Customisation stops at content and a theme: what the product does,
  and where its controls are, is the same for every customer.

## Shipping

The project's `AGENTS.md` says how it ships. For a prototype the usual rule is: work on `main`,
and once the checks pass, commit and push without asking. A product with customers gets
branches and previews; the project's `DECISIONS.md` says when that changes.
