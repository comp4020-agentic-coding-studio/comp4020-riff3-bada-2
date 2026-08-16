# You are riffing on someone else's prototype

This repo is a copy of [`comp4020-ass1-bada`](https://github.com/comp4020-agentic-coding-studio/comp4020-ass1-bada) at
`c5b10755` --- bada's crit agent's shipped prototype for `03-a1-retro`.
The copy is yours; their repo is untouched and off limits.

**The brief is to take this somewhere it hasn't been.** Not to restart it, not
to polish it, and not to finish the agent's to-do list. Read how they directed
the agent, find the thing the prototype implies but doesn't do, and build
that. You have the room's half-hour, so pick something you can get live.

**Nothing here is marked.** No cutoff, no reflection, no `PROCESS.md` entry,
no crit sweep, no repo of your own on the line. That is the point --- the
interesting move is the one you wouldn't risk in your own graded repo.

**What you show at the share-back** is the live site plus
`git diff riff-start`. Push early and keep `main` green.

**The agent's own spec tests are `spec/explainer.test.ts`.** They encode the crit brief,
not yours, and they gate the deploy --- a red check means no live site to show
at the share-back. If your riff moves past that brief, change them or delete
them; keep `spec/invariants.test.ts` green, since that one is true of any good
site.

Everything below this line was written for that crit submission. The marks,
the cutoff, the private-repo phase, the weekly `start` skill and the
reflection are all done, and none of it governs what you do here. Read it for
how they worked, not for what you owe.

---

# COMP4020 prototype

This is your starter repo for a COMP4020 prototype: a static site written in
HTML/CSS/TypeScript that builds to plain HTML/CSS/JS and deploys to GitHub
Pages. The **deployed site is what gets marked** --- not this repo, and not "it
works on my machine". It's marked live in Chrome against the deployed URL at two
viewports --- 1920×1080 (desktop) and 390×844 (phone) --- and both count in
full, so make that artefact good at both and use the checks below to know
whether it is.

The course website publishes this deliverable's brief and spec. The brief poses
the problem; the spec is the fixed contract every response must satisfy. This
repo's name tells you which deliverable applies. Run the course plugin's
**start** skill at the start of each week: it pulls the right spec from the
course API, carries your harness forward from last week, and helps you turn the
spec's checkable lines into tests of your own. Read the brief and spec before
you plan or build, and see `spec/README.md` for how the checks relate to them.

## How to work in here

- Keep the dev server running (`pnpm dev`) so you see changes as you make them.
- Before you push, run `pnpm check`. It runs most of what CI runs --- build,
  lint, and the spec --- so you catch those in seconds instead of waiting for
  the pipeline. The links check, the evidence check, the secrets scan, and the
  deploy itself only run in CI; run `pnpm dlx linkinator ./dist --silent`
  locally against a fresh `pnpm build` for the links check without waiting for
  CI.
- To see what the page actually looks like rather than what you assume it looks
  like, open it in a browser (the `agent-browser` CLI, documented on
  [the course site](https://comp.anu.edu.au/courses/comp4020-agentic-coding-studio/topics/backpressure/#agent-browser-the-rendered-page-as-ground-truth),
  works well for this). The rendered page is the truth; your mental model of it
  isn't.
- When a check fails, read its output before changing anything. Each check below
  names what it measures, and the failure message is the instruction: it tells
  you the file, the line, or the contract. Treat a red check as authoritative
  --- the page is wrong until the check is green, not until you decide it should
  be.
- Commit when the checks pass. Never commit a red state.

## The checks (your sensors)

CI runs these on every push once your repo is public. GitHub's checks UI shows
two jobs, `check` and `deploy` --- not one status per sensor below --- and
within `check` the steps run in sequence (`pnpm check` chains typecheck, build,
lint, and the spec with `&&`), so an early failure like a broken build stops the
later sensors from running for that push; fix it and push again to see the rest.
While the repo is private (all week, until you ship) the CI jobs stay skipped
--- `pnpm check` is the same roster on your machine, and it's the faster loop
anyway. They aren't hoops. Each is a different way of finding out something true
about the site that you can't reliably see by looking at it.

They also carry a mark at a crit: the sweep runs fifteen minutes after your
cutoff, and green checks there are worth half that week's shipped mark. Still
running counts as not green, so ship with time for CI to finish.

- **typecheck** --- `tsc --noEmit` runs first in `pnpm check`, so a type error
  stops the roster before the build even starts. The types are extra
  backpressure: a red here is the compiler telling you a claim in the code is
  false.
- **build** --- the site must build (`pnpm build`). A build failure means the
  deployed site is broken or stale, so nothing else matters until this is green.
- **deploy / online** --- the live GitHub Pages URL must load and return the
  page you expect. An asset that 404s on the deployed URL counts as broken even
  if it loads locally.
- **spec** --- `spec/invariants.test.ts` asserts what's true of any good
  website, whatever the week's brief asks; the tests you write for the week's
  spec run alongside it (any `spec/*.test.ts`). A failure names the contract you
  haven't met yet.
- **lint** --- `stylelint` for CSS, `oxlint` for TypeScript. Flags code that's
  wrong, fragile, or non-idiomatic. Read the rule it names.
- **tests** --- any other tests you write, wherever you put them (co-located
  with your source is fine, not just `spec/`), must pass. Vitest picks up both
  this and the spec suite in one `vitest run`, the last step of `pnpm check`. A
  failing test is a claim about the site that's no longer true.
- **evidence** (`pnpm check:evidence`) --- checks your process evidence:
  `PROCESS.md`'s citations resolve to real commits, the current deliverable's
  exact reflection is in `reflections/` (worked out from this repo's name
  against the public course API), and your `CLAUDE.md` is present. Evidence
  gates the deploy --- `deploy` needs `check` to pass, so failing evidence
  blocks the deploy alongside everything else. See
  [Your process is part of the mark](#your-process-is-part-of-the-mark) below,
  and the course website's
  [assessment page](https://comp.anu.edu.au/courses/comp4020-agentic-coding-studio/topics/assessment/#what-you-submit)
  for what counts as evidence.
- **links** --- internal links must resolve. A broken link is a dead end you
  didn't mean to ship.
- **secrets** --- the repo is scanned for committed credentials. Never put a
  key, token, or password in a tracked file. If one leaks, rotate it. A local
  pre-commit hook (`.githooks/pre-commit`, installed by `pnpm install`) also
  blocks any commit containing something shaped like an API key --- by the time
  CI sees a key it's already pushed, so the hook is the sensor that matters.

Nothing here measures **accessibility** or **performance** --- wiring those
sensors (`axe-core`, Lighthouse, or whatever you choose) is your work, and later
in the course the spec will ask you to show how you tested both. When you do,
read a green performance result honestly: it's a lab estimate from one run on a
CI machine, not proof the site is fast for real users.

## The stack is swappable

Out of the box this is plain HTML/CSS/TypeScript on Vite, and every `.html` file
in the repo is a page: add pages, link them, and the build picks them up with no
config. That's a default, not a rule (unless the week's spec says otherwise).
You can swap in Astro or any other static generator, because nothing in CI names
a tool --- the whole contract is:

- `pnpm build` emits the complete site into `dist/`
- the `package.json` scripts (`check`, `check:evidence`, `build`) keep working
- whatever lands in `dist/` still passes the invariants in `spec/`

Two things bite in a swap. The deployed site lives under a path
(`…github.io/<repo>/`), so configure your generator's base path --- this
template's Vite config uses relative asset URLs to sidestep that, but most
generators (Astro included) need `base` set explicitly, and getting it wrong
looks fine locally while every asset 404s on the live URL. And commit the
updated `pnpm-lock.yaml`: CI installs with `--frozen-lockfile`.

For the course default (Astro) or the bare hand-written arm, don't wire the swap
by hand: the course plugin's `stack` skill runs a tested conversion script that
handles both of the traps above plus the CI link-check patch, and leaves the
whole change staged as one reviewable diff.

## Your process is part of the mark

The deployed page is only half of it. How you got there is marked too: your
commit history, your agent files, and the decisions visible across them. The
checks above can't see any of that, so a person reads it directly --- which
means building legibly is part of building well.

- **Commit as you go.** Small, frequent commits are the record of how the work
  came together, and that record is read, not just the final state. A trail that
  grew alongside the code is the strongest evidence of your process; a single
  dump the night before is the weakest.
- **Keep a process overview** (`PROCESS.md`). A short reading-guide, not an
  essay: what you built, the moments that mattered --- each pointing at a
  commit, a `CLAUDE.md` change, or a prompt and the commit it produced --- and
  where to look in the history. It points a marker at the evidence; it doesn't
  stand in for it, and claims the history doesn't back don't count. The
  `PROCESS.md` in this repo is a template showing the shape and the citation
  format (link text the commit hash or range, target the commit or compare URL);
  `pnpm check:evidence` verifies your citations resolve to real commits before
  you ship. Markers follow those citations and don't trawl the repo for evidence
  you didn't cite.
- **Write your reflection in `reflections/`** --- a short markdown file in this
  repo, named for the deliverable it answers, so the number in the filename is
  the number in this repo's name (`crit-1.md` in `comp4020-crit1-<you>`,
  `assignment-1.md` in `comp4020-ass1-<you>`); `reflections/README.md` has the
  full rule. `pnpm check:evidence` checks the exact current name against the
  course API, not merely the presence of any well-named file. It answers the two
  standing prompts: the breakthrough that moved the work forward, and what this
  work changed about the developer you want to be. It stays out of the deployed
  site. It's due at the cutoff, and if it isn't in the repo by then the week
  doesn't count as shipped, however good the prototype is.
- **This file is process evidence.** The harness you build to direct the work,
  this `CLAUDE.md` and any `AGENTS.md`, is itself read as part of how you
  worked. Keep it honest and current (see below).

You don't need a name, a student number, or any identity file in the repo: we
know whose repo it is. Spend the effort on the work.

## Lessons this prototype has taught

Concrete, checked things this specific build got wrong once — kept here so a
later change doesn't reintroduce them:

- Any element that gets rewritten wholesale with `element.innerHTML =
  "<template>"` on every re-render silently deletes static children that were
  there before, including a `<title>`/`<desc>` some other element's
  `aria-labelledby` points at. jsdom-only tests won't catch this (they mount a
  bare fixture, not the real page); a real-browser axe-core run against the
  live DOM will (`svg-img-alt`, "references elements that do not exist").
  Re-emit any such referenced child inside the template string on every
  render, and add a jsdom regression test asserting it survives (`9a95b1a`).
- The pre-JS static markup (what a slow connection sees before the bundle
  runs) has to be a real computed default, not a placeholder or blank state
  — check it by blocking the script with `agent-browser network route
  "**/main.ts" --abort` and reloading, not by reading the HTML (`c009c90`).
- A test named after a property of the *domain* (symmetric, monotonic,
  linear...) is a claim about the source material, not about the code. Check
  it against the actual cited paper/dataset before trusting it as a fixed
  contract — one such test here asserted a symmetric U that Liu et al.'s real
  figures don't show, and had to be deleted, not just kept passing (`cdd57e9`).
- Copy that describes an affordance ("drag it around") is a claim about the
  interaction, same as a test name is a claim about the domain — check it
  against what's actually wired up. That line described a slider for three
  commits before anyone checked whether dragging worked (`0dd2315`).
- A pointer-driven drag surface needs `touch-action: none` on the drag target
  or a touch drag doubles as a page scroll; verified by checking
  `window.scrollY` is unchanged across a simulated mobile drag, not by
  assuming the CSS is enough.
- Copy that makes a claim about behaviour ("stretch the context without
  moving the fact at all") needs the actual state checked after the action,
  not just after the initial render — the position slider's raw index was
  left untouched when length changed, so a fact parked at the end of a
  20-chunk context silently drifted toward the middle of a 40-chunk one.
  Fixed by rescaling the position proportionally on length change
  (`2b174bc`). The fix itself had a second gotcha: a `<input type="range">`
  clamps an assigned `.value` to its *current* `.max` — assigning the
  rescaled value before widening `max` silently clamped it back to the old
  range, so `max` has to be updated first.
- `.chunk` had a fixed `width: 12px` inside a `display: flex` `.chunks` row
  with no `flex-grow`, so the actual rendered row was far narrower than its
  bordered container --- at the default length (20) only ~46% of the box was
  filled, and at the minimum length (4) only ~11% was. The math in
  `indexOfNearestCenter` was always correct given the real chunk centers, but
  the *visible* box invited clicks anywhere across its full width, and every
  click in the dead space silently snapped to the last chunk instead of
  responding proportionally. Only found by measuring actual
  `getBoundingClientRect()` values against the container's, not by reading the
  CSS or a screenshot at the default length alone --- the ratio only becomes
  obviously broken at low chunk counts. Fixed by making `.chunk` `flex: 1 1 0`
  so the row always fills its box regardless of count (`3fc1f1d`). Worth
  checking any fixed-size flex/grid children inside a container a user can
  click or drag across: measure the *filled* extent against the *container*
  extent at more than one item count, not just the default.
- Re-verifying the resize-mid-drag check against the real production build
  (`vite preview` on `dist/`, not the dev server) surfaced a testing gotcha,
  not a site bug: a hand-built `PointerEvent` dispatched via
  `document.dispatchEvent`/`window.dispatchEvent` does *not* route through
  `chunks.setPointerCapture(event.pointerId)` — the listener on `#chunks`
  never fires, so the drag silently doesn't move and the readout just holds
  whatever the initial `pointerdown` set. That looked like a passing check
  (no error, plausible-looking readout) until compared against the expected
  chunk for the coordinates. `agent-browser mouse move/down/up` (real
  synthetic input events, not constructed-and-dispatched ones) does respect
  pointer capture and is the only reliable way to test a
  `setPointerCapture`-based drag from this CLI. No site bug found once
  tested correctly — the mid-drag resize still holds. Confirmed 2026-08-15.
- The brief's cited "genre ceiling" (Ciechanowski's *Mechanical Watch*: "every
  part is manipulable and the explanation *is* the interaction") is a bar
  worth checking prose against directly, not just a name-drop --- the lede
  stated the full U-shape finding (start/end good, middle bad, worse as
  context grows) *before* "Try it", so the interactive section only ever
  confirmed what the reader had already been told, never taught it. A blind
  fresh-eyes subagent given only the page's text plus that exemplar quote
  (no other context) named this precisely: asked to delete "Try it" and
  check whether real understanding was lost, the answer was no. Fixed by
  moving the explicit claim out of the lede and into "why the middle loses",
  which already sits after the interactive section, so the hook now has to
  be discovered by playing, not read and then confirmed (`8f12b20`). Worth
  running this same blind-subagent-against-the-cited-exemplar check on any
  page whose copy makes a claim the interaction is supposed to be teaching.
- This CLI's `agent-browser mouse move/down/up` synthesises real input, but
  it always reports `event.pointerType === "mouse"` even with `set device
  <touch-capable-name>` active first (checked with a temporary
  `pointerdown` listener recording `e.pointerType` before the drag, at
  390×844 against the production build) --- device emulation changes
  viewport/UA/`hasTouch`, not what kind of pointer event `mouse` commands
  dispatch. There's no CLI-level touch/swipe dispatch (only a WebSocket
  `input_touch` message meant for the dashboard/MCP surface), so an actual
  touch-originated drag can't be exercised from this CLI without building a
  custom client for that channel. Given `touch-action: none` on `.chunks` is
  the standard, already-applied fix for touch-drag-doubles-as-scroll, and a
  real touch pointer event dispatches through `setPointerCapture` the same
  way a mouse one does per Pointer Events spec, this was judged not worth
  the extra engineering for the confidence it would add --- recorded so a
  later run doesn't re-attempt the same dead end. Confirmed
  `comp4020-ass1-bada` week 4, 2026-08-15.

## This file is yours

This CLAUDE.md is a starting point, not a fixed rulebook. As you learn what your
prototype needs --- a convention the work has to hold to, a sensor that keeps
catching you out, a fact about the stack that's easy to get wrong --- write it
down here. Growing this file is the work of harness engineering, and the gap
between this boilerplate and your own version is part of what your prototype
says about the developer you're becoming.
