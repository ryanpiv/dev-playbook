# Lessons

Things learned the hard way in earlier projects, each as a rule and its reason, so the next
project starts past them. Grouped by topic. Add one when a lesson would apply to another
project; prune one that no longer holds.

In this file: [Next.js](#nextjs) · [CSS](#css) · [forms and server actions](#forms-and-server-actions) ·
[databases](#databases) · [browser APIs](#browser-apis) · [customisation](#customisation) ·
[layouts](#layouts) · [long lists](#long-lists) · [signing in with another service](#signing-in-with-another-service) ·
[email](#email) · [logs and shared channels](#logs-and-shared-channels) · [self-hosting](#self-hosting) ·
[checking in an agent's browser](#checking-in-an-agents-browser) · [tooling](#tooling)

## Next.js

- **Never export a constant from a `"use client"` file.** A server component that imports it
  gets a client reference, not the value, with no error. A cookie name imported that way
  matched no cookie, so a remembered choice was never read for weeks, and Jest could not see
  it. Keep values both sides read in a plain `src/data/` module and guard it with a test that
  scans client files for `export const`.
- **Route `params` and `searchParams` are Promises** in Next 15 and later:
  `const { slug } = await params`.
- **The file that intercepts requests protects nothing**, whatever the current Next calls it
  (`middleware.ts`, renamed `proxy.ts` in Next 16, seen 2026-12-01). Each page and action
  checks the session itself.
- **A page that replaces the layout must carry what the styles key on.** `global-error.tsx`
  renders its own `<html>`; with themes selected by attributes on `<html>`, it came out
  unstyled until it set them itself.
- **"Try again" after an error needs `router.refresh()` with `reset()`.** `reset()` alone
  redraws the payload that already failed.
- **Next.js keeps a redirect's address in the thrown error's `digest`**
  (`NEXT_REDIRECT;push;/path;303;`) with no public reader. If code must know where a server
  action redirected (to clear a draft only after a real save), read it in one helper and test
  that helper against a real `redirect()`, so an upgrade that changes the shape fails in a test.
- **Two layouts of one page: render each as a tree on the server and let a small client
  component show one.** Hiding one with CSS leaves two of every id and form on the page. Send
  both only to someone who can switch between them, so the switch is instant for them and
  ordinary readers pay nothing.
- **A page's wait is its number of trips to the database, one after another.** Start every
  read together with `Promise.all` after the session is known.
- **A loading bar that listens for clicks must listen in the capture phase.** `<Link>` cancels
  the default action to navigate itself, so a bubbling listener that skips cancelled clicks never
  starts the bar, with no error. Test it with a link whose handler calls `preventDefault`.
- **A route `loading.tsx` can make a fast page slower.** It shows at once, but React reveals the
  finished page in batches, so a page ready in 30 ms appeared after 800 ms or more. When pages
  answer fast, prefer a progress bar from the click; keep loading screens for slow ones.
- **A Content-Security-Policy with a nonce breaks in three quiet ways.** Set it in the request
  interceptor with a fresh nonce each request (the framework's bundled docs show the pattern),
  then:
  - every page must render per request, or a prerendered page carries no nonce and its scripts
    are refused: make the root layout dynamic (`await connection()`);
  - React and `next/image` write inline `style` *attributes*, which no nonce can cover. Allow
    attributes only, with `style-src-attr 'unsafe-inline'`, and keep `style-src` on the nonce;
  - `upgrade-insecure-requests` on a site reached over plain HTTP (a local or LAN address)
    rewrites every request, redirects included, to `https://`, and the page never loads. Add
    it only when the site's own address is HTTPS.

  None of these shows as a build or test failure; check the browser console on a real page.
- **The bundler follows `new URL("…", import.meta.url)` in any module the app imports** and fails
  the build when the path is a folder meant for Node at run time (migrations, say). Keep such
  code behind its own entry point that only the script which needs it imports.

## CSS

- **`overflow-x: hidden` on `<body>` silently breaks every `position: sticky`.** It makes
  `<body>` a scrolling box that never scrolls, so a sticky header scrolls away with the page and
  nothing looks wrong in the CSS. Put `hidden` on `<html>` only and `clip` on `<body>`. Check
  any sticky header by scrolling a page taller than the window; a short page hides the bug.
- **A header that really sticks needs `scroll-padding-top` on `<html>`**, or in-page jumps land
  under it. Anything sticky that can be taller than the window needs a `max-height` and its own
  scroll.
- **Quote Sass map keys that are also colour names.** A bare `tomato` key is a colour to Sass,
  and a minified build can write it into a selector as `#ff6347`. Sass warns only when the key
  is interpolated.
- **A custom property set on `<html>` can't use a per-element value.** `hsl(var(--h) …)` resolves
  on `<html>`, where `--h` doesn't exist. Pass the parts (`38% 88%`) and build the colour on the
  element.
- **Set every property in every theme block, with `initial` for "not used".** A property left
  out is inherited by a nested sample from the page around it.
- **A themed choice between things to draw can still be CSS only.** Render every variant and
  let each theme block set which one is `display: block`, so trying one is a single attribute.
- **Decorative text that repeats a visible title goes in `content: attr(data-…)`**, not in the
  DOM, so it isn't found by search, copied, or matched by `getByText` twice.
- **Make headings scalable before offering typefaces.** Write a heading's size as `--fs` and set
  `font-size: calc(var(--fs) * var(--display-scale))` once.
- **A box sized to its text, with a minimum, a wrap width and a maximum for one long word, needs
  no script.** Put the text in a grid with `grid-template-columns: fit-content(<wrap width>)`,
  give it `overflow-wrap: break-word` (not `anywhere`, which makes the longest word count for
  nothing) and a `max-width`. A plain `max-width` alone broke a long surname one letter from its
  end. `text-wrap: balance` breaks a hyphenated name at its hyphen; for names, plain wrapping
  reads better.
- **Size pieces against their container** (`container-type: size`, then `cqw` / `cqh`) when the
  same element appears at very different sizes.
- **Put hover styles inside `@media (hover: hover)`.** On a phone a tap applies `:hover` and it
  stays until the next tap elsewhere, so a button looks pressed after it is used. A `hover`
  mixin that wraps `&:hover:not(:disabled)` in the media query keeps every control right.
- **Every control ships with hover, pressed (`:active`), `:focus-visible` and disabled states**
  in its first version. A button without hover was the first thing noticed in a review. One
  `control` mixin (touch-target height, transitions, pressed nudge, disabled look, no motion
  when reduced) gives each control all of them.
- **The dev server keeps a failed Sass compile of a module** until that module's own text
  changes or the server restarts. Add a token or mixin before the first module that uses it.

## Forms and server actions

- **A server action that gets no answer throws, and takes the page with it.** With the
  connection down, a form given a server action lands in `error.tsx` and what was typed is gone.
  Wrap every call in one helper (`askServer`) that calls `unstable_rethrow` first, so redirects,
  "not found" and "sign in again" still carry on up, then says the save didn't go through and
  puts the typed text back. Guard it with a source scan for a bare `<form action={xAction}>`.
- **React empties a form after its action even when the action failed.** The restore has to
  ride the action's own state (`useActionState`, then an effect), not a separate `useState`,
  which can land a redraw too early and be wiped.
- **React resets a form's fields after its action even when they are controlled, and the state
  never hears of it.** A select showed its first value while the form held another; jsdom tests
  passed. Draw the fields again after each answer (a `key`), or keep them uncontrolled and refill
  them from what the action hands back.
- **A `<select>` ignores a changed `defaultValue`.** Give it a `key` to refill it.
- **A press that changes a hidden field fires no `input` event**, so a form's `onInput` (a draft
  kept on the device) misses it. Tell the listener after the field has changed on the page, and
  never on mount: a call on mount can run before the draft has been read and wipe it.
- **Error copy says only what is known.** When a save gets no answer it may or may not have gone
  through: "may not have gone through", never "nothing was saved".
- **Keeping a long form's text on the device:** store on every change, key it by tenant, person
  and item, restore it by itself and say so with a way out, and drop it when it says no more
  than what is saved. Give the fields a `key` to restart them from a draft; don't push values
  into uncontrolled inputs.
- **Hold a draft until the real thing is on the page.** Clearing a local draft as soon as a
  server action returns shows the old state for an instant, because the refreshed server props
  land a moment later. Drop a draft entry when the props that match it arrive.
- **One step of undo fits in the settings record.** Keep "before" beside "now" with who and
  when, swap them to go back (so going back can be undone), and skip a save that changes
  nothing, or the real step back is lost.

## Databases

- **Migrate the dev database before saving code that reads a new column.** The dev server
  reloads at once, and an open tab got a 500 in the seconds between the query changing and the
  column existing.
- **Migrations are appended, safe to run again, and harmless to the release before.** When the
  build runs the migration, production is migrated before the new code serves, and a rollback
  leaves the schema in place. Add columns with defaults; stop using a column in one release
  before dropping it in a later one.
- **Over an HTTP database driver (Neon's), a write of several statements goes as one
  transaction, and each statement checks for itself.** There is no connection to hold, so a later
  statement can't use what an earlier one returned. Lock the row that decides everything first
  (`SELECT … FOR UPDATE`), repeat "is it still waiting?" in every statement that writes, and mark
  the thing done last, only if the write it stands for happened.
- **Postgres refuses a statement handed a value it never names.** Give each statement exactly
  the values it uses; a test that counts `$n` against the values catches it early.
- **Batch reads made in the same tick.** A trip over HTTP costs 30 to 60 ms whatever it carries.
  A `db.ts` that gathers statements asked for in the same turn of the event loop and sends them as
  one request makes a page's parallel reads one trip. Log trips over a threshold with the
  statement's text, never its values.
- **Name the role an action saw in the `UPDATE`** (`AND role = $n`), so two people pressing
  buttons at once can't get round a permission check between them. Let a unique index refuse
  what must be single (one owner per tenant).
- **Settings per tenant are a JSON column of overrides over defaults in code.** A missing value
  means the default, so a new setting needs no backfill. A new kind of setting is a new key, not
  a new column.
- **Print the database host a script touched,** and check it is the one you meant, before and
  after anything that writes or deletes.
- **With a connection pool, a session-level advisory lock can be released on another
  connection.** `pg_advisory_lock` belongs to one connection; the pool may hand the unlock to a
  different one, and the lock is held until that connection closes. Take
  `pg_advisory_xact_lock` inside a transaction on one connection instead; it ends with the
  transaction.
- **Create the migrations table under the same lock.** Two processes running
  `CREATE TABLE IF NOT EXISTS` at the same moment can still collide on the catalogue.
- **A migration file with several statements must be sent without parameters.** Postgres runs
  several statements in one message only in the simple protocol, which drivers use when no
  values are passed. Record the file's id in a second statement.
- **Checksum each applied migration** and stop when an applied file has changed: editing one
  instead of adding a new one is the mistake this catches.

- **A sync that deactivates or deletes what is missing from an answer needs a limit.** An
  upstream answer that comes back empty or half empty, without an error, would remove
  everything. Refuse a run that would remove more than a set share (half, say) once there are
  more than a handful, record the refusal where monitoring sees it, and let a person run it
  again.

## Browser APIs

- **The screen wake lock is dropped whenever the page is hidden and never taken back.** Ask again
  on `visibilitychange`, and show "on" only while the lock is really held. Some embedded browsers
  refuse it outright, so it can only be seen on a real phone.
- **A sound that must be on time is set ahead on the Web Audio clock, not played from a page
  timer.** Browsers slow a hidden page's timers (Chrome to once a minute after five minutes) and
  leave already-scheduled sound alone. The audio clock stops where the whole page is stopped (a
  locked phone), so also check the page's own clock when it wakes and ring at once if the ring is
  still to come. Open the audio context in the press that starts things.
- **A timer counts towards a moment, not down from a number,** so one the browser stopped ticking
  is right again at once.
- **Editing text in place:** `contentEditable="plaintext-only"` with React given constant
  children, so React never rewrites what is being typed and the caret holds. Words inside a link
  need their own edit button; the press belongs to the link.
- **A "page is loading" bar that guesses from clicks must leave out controls inside links.** A
  button nested in a link counted as a page change and the bar ran with nothing loading.
- **Put a step or a selection in the address with `history.replaceState`** so a reload opens there
  and Back leaves in one press.
- **A screen reader reads an `aria-live` region every time it changes.** Keep a ticking clock
  outside it.

## Customisation

- **Customisation is settings over defaults in code, edited in place.** Store only what a tenant
  changed. Edit it on the real page (the WordPress Customizer and Shopify theme editor pattern),
  not on a page of form fields, which reads as "databasey" to ordinary users. Show a preview, and
  make the link between a control and what it changes obvious.
- **Words a tenant can change:** a registry of ids with defaults and maximum lengths, one
  component that shows a word by id, a draft kept in the browser tab, and a publish that sends
  only the changes so two editors keep each other's.
- **A look a tenant can choose is attributes on `<html>` and blocks of custom properties** (see
  [coding style](coding-style.md#theming)). Keep the old design as the first choice of each part
  and prove nothing moved by comparing computed styles before and after.
- **Customisation stops at content and a theme.** Before offering a choice, ask whether it
  changes what a page says or how it is drawn (the tenant's), or what someone can do and where
  they find it (the product's). A layout that moves buttons is on the wrong side even if nothing
  is lost. Keep a written list of what is the same for every tenant.
- **Letting people correct what the app reads from their text:** keep the text, store only the
  corrections, and key them by the text they are about. The preview is the control: each thing
  the app read is a button that says what was read. Keyed by the line's own words, a correction
  follows its line when lines are added, removed or reordered. The one case to handle by hand is
  a line reworded in place.
- **When a tool shows a hierarchy of people, keep relationship and rank apart.** Draw the shape
  from the relationship; show who has the say as a badge and a sentence.

## Layouts

- **A second layout of a page is cheaper as one frame with a slot.** Two whole-page layouts built
  from shared pieces needed an arrangement prop on five components and every new control placed
  twice. One frame with the chosen content in the middle needed none; a test that the content
  holds no button, checkbox or text box keeps it that way.
- **Before building a full-screen mode, look at what the design does with the site's own header
  and menu, and try it at 375 by 667 with them in place.** A mock had dropped the bottom menu, the
  build kept it, and a step no longer fitted the screen.
- **A design mock's wording can claim things the data doesn't say.** When building from a mock,
  check each sentence against what is stored.

## Long lists

- **Position the rows of a virtualized list with `top`, not `transform`.** A row moved with
  `translateY` keeps its layout position at the top of the list, so a `position: sticky` header
  inside it sticks against the wrong place and slides to the bottom of its row once the page is
  scrolled.
- **Redraw a virtualized list at most once a frame.** Drawing inside the virtualizer's
  `onChange` re-enters while the previous draw is placing rows, and later rows keep stale
  positions: rows overlap or leave gaps. Schedule the draw with `requestAnimationFrame`, place
  every row, then measure them.
- **TanStack Virtual's core reads `process.env.NODE_ENV`.** Loaded in a browser without a bundler
  it throws; replace the reference when vendoring it, or let the bundler define it.
- **An effect that loads more must not cancel its own request.** One that sets `loading` and
  lists `loading` among its dependencies re-runs at once; its cleanup cancels the request just
  sent, so the answer is dropped and "Loading…" stays forever, with no error anywhere. Hold the
  request in flight in a ref and cancel only when the component goes away. A test that loads
  two pages in a row catches it; one page doesn't.
- **A "still mounted" ref is set in the effect's setup, not only cleared in its cleanup.** React
  mounts twice in development (StrictMode); a flag cleared in cleanup and set only by its initial
  value stays false after the second mount, and every answer is dropped. Render the component
  inside `<StrictMode>` in its test.
- **Check a virtualized list by measuring**: the gap between each row and the next should be 0,
  and only a handful of rows should be in the page however far it scrolls.

## Signing in with another service

- **No popups.** On phones a popup opens as a new tab, in-app browsers block it, and people don't
  come back to the first tab. Send the same tab to the other service's sign-in page and have it
  send the browser back. Offer a short-code sign-in ("enter this code on any signed-in device")
  as a plain alternative, not only for TVs.
- **Tie the attempt to the browser that started it** with an HttpOnly cookie set when it starts,
  and check only that attempt. Otherwise someone can send a link that signs the victim into the
  sender's account.
- **Never build an inline password form for another service's account.** It handles their
  password, breaks two-factor and single sign-on, and looks like phishing.
- **Use the person's token once and drop it**: read who they are, check they may come in, store
  only the account id and a display name.
- **Membership checked only at sign-in outlives removal.** Sync the list of who may come in on a
  schedule and end the sessions of anyone no longer on it.
- **The sign-in page is minimal**: the logo, one sentence, the button, the code link. An
  invite-only site doesn't explain itself to strangers.

## Email

- **Gmail clips a message over about 102 KB** and hides the rest behind a link. Keep a
  newsletter's HTML well under it and test the size.
- **Gmail's iOS app inverts dark mode itself.** Dark text on a light or saturated button comes
  out light on light. Give buttons light text on a saturated colour, which reads in both modes.
  Background colours survive as `background-image: linear-gradient(c, c)`; light text survives
  inside two nested spans with `mix-blend-mode: screen` and `difference` on black, applied only
  under Gmail's `u + .body` selector.
- **Template engines that escape by default** (Mako's `h` filter, for one) keep a title with an
  ampersand from breaking the HTML; turn that on before the first template, not after.

## Logs and shared channels

- **Nothing that identifies a person goes into a log, a chat webhook or an alert.** A message
  that seemed internal was read by everyone in a channel. Post an anonymous ref (a short salted
  hash) and look it up on the server when needed.
- **Redact in the logger as a last line of defence**: email addresses, long secret-looking
  strings and secret query values, in the message and every string field.
- **Error messages name the service and the path, never the key, the host or the query string.**

## Self-hosting

- **A bind-mounted folder that a build replaces by renaming leaves the container serving the old
  one.** The mount follows the original folder, which is now deleted. A build that writes into
  a mounted folder updates files in place (write each to a temporary name, then rename over the
  old file) and removes what it no longer makes.
- **A health check must not depend on another service.** One that waits on a neighbour turns
  that neighbour's restart into a restart of this one.
- **Run migrations in a one-shot container that the others wait for**, rather than in each
  service's start-up.
- **Give the internet-facing container only its own settings**, and test that the list holds no
  key for another service.

## Checking in an agent's browser

- **Two long-standing bugs were found in one day only by checking in a real browser what the docs
  said was true** (a header that "sticks", a choice that "is remembered"). When a doc claims a
  behaviour, try it once for real.
- **To see a whole wide page,** `Emulation.setDeviceMetricsOverride` with a `scale` (about 0.5 for
  a 1280 page) fits it in the screenshot. For a full-size image, `Page.captureScreenshot` saves
  base64 to a file.
- **A screenshot straight after a click or a theme change can show the frame before,** or borders
  half-way through a transition. Wait, and take it again.
- **Don't send browser calls that depend on each other in one batch.** A screen-size change and a
  screenshot sent together gave a picture at the old size.
- **The agent's tab is in the background,** so `blur` and `focus` don't fire and a feature that
  relies on them looks broken when it isn't. Turn on `Emulation.setFocusEmulationEnabled` for the
  check, and don't make a key press depend on a blur to finish its work.
- **To be two signed-in people at once, use `http://127.0.0.1:3000` beside
  `http://localhost:3000`.** The browser keeps their cookies and storage apart. Sending a `Cookie`
  header through the browser tools did not work: the browser's own cookie won.
- **The agent's tab shares `localStorage` with the owner's tab on the same address.** After
  testing a remembered switch, remove the key.
- **To try a layout with awkward text, swap the text on the page and measure, saving nothing.**
  One script set test names, read every box's size and where each name broke, under each typeface
  and text size; thirty-six combinations took seconds.
- **To prove a page makes a sound without ears,** connect an `AnalyserNode` beside the output and
  read its peak. Stop the sound as soon as it is measured: it plays out loud.
- **A strict Content-Security-Policy blocks a test tool's string predicates** (Playwright's
  `wait_for_function` with a string needs `unsafe-eval`). Poll from the test instead: read the
  page's text in a loop. That the policy refused it is a sign the policy works.
- **Playwright's WebKit screenshots trip a strict style policy, and the noise looks like a
  real bug.** Each `page.screenshot()` in WebKit adds its own unsigned `<style>`, so a nonce-only
  `style-src` logs one "Refused to apply a stylesheet" per screenshot. Chromium and a WebKit run
  without screenshots log none. Prove it with a page that only takes screenshots, then set aside
  only the policy messages logged while a WebKit screenshot is being taken. Never loosen the
  policy to quiet it. Two review rounds went into chasing this as an app bug.
- **Compare computed styles before and after a hover or a focus** to prove the states exist; a
  screenshot can't show a hover that isn't there.
- **Demo data that reseeding would destroy can be built through the app's own screens instead,**
  which also tests them. Say in the report that the seed was not run, and remove rows a test left
  behind, by id, after printing the database host.

## Tooling

Fixes tied to particular releases of the test tools are in
[testing, last needed](testing.md#last-needed), and facts about releases in
[stack, last seen](stack.md#last-seen). What is here holds whatever the version.

- **Read the Next.js docs bundled in `node_modules/next/dist/docs/` before writing
  Next-specific code.** They match the installed version; what an agent remembers may not.
  `create-next-app` writes an `AGENTS.md` saying the same.
- **Import Sass tokens by relative path** (`@use "../../styles" as *;`). It works with every
  bundler; `sassOptions.includePaths` did not under Turbopack (2026-11).
- **A test that something is refused checks who refused it.** A request MSW was meant to block
  also fails when the real network does, so assert on MSW's own message as well; otherwise a
  renamed option goes unnoticed.
- **`.env*` in `.gitignore` also ignores `.env.example`.** Add `!.env.example`.
- **A config file's default export is a named function or a value**, not
  `export default async () => …`, which ESLint's `import/no-anonymous-default-export` warns on.
- **Anchor ignore rules meant for the repo root.** An unanchored `data/` in `.gitignore` also
  ignored `src/data/`, so a module and its test never reached CI while everything passed
  locally. Write `/data/`.
- **Prettier `--write .` skips ignored files**, so a file hidden by a bad ignore rule is never
  formatted and fails `prettier --check` once it is tracked.
- **Set the git identity before the first commit** to the GitHub no-reply address, or commits
  carry the machine's own user and host name.
