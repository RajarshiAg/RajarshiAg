# SPEC-01 — Scroll-driven episode auto-open

**Ticket:** RA-06 · **Implements:** `BRIEF.md` §6 · **Supersedes:** plan Task 6 "click/keyboard only"
**Owner ruling (2026-09-11):** build it per the brief, *and* escalate refinement to
`/impeccable animate`. Both halves are required — this spec is the engineering half.

---

## Why this exists

`BRIEF.md` §6 says episodes open as they enter the viewport. The approved plan's
Task 6 specified click/keyboard only, and that is what shipped. The build was
right to be cautious — the reason is real and is stated below — but the brief is
the contract and the owner has confirmed it.

## The actual hazard, stated precisely

`Reel` keeps exactly one episode open. Auto-opening episode N therefore *closes*
episode N−1. If N−1 sits above the current scroll position, the document shrinks
by its body height and **everything below jumps up by that delta**.

CSS scroll anchoring (`overflow-anchor`) fixes this in Chrome and Firefox.
**Safari does not implement it.** So we do not rely on it.

**Mitigation (required, not optional):** measure and compensate by hand.

```
before = collapsingEl.getBoundingClientRect().top   // relative to viewport
apply the open/close state change
after  = collapsingEl.getBoundingClientRect().top
if (before < 0) scrollBy(0, after - before)          // only when it was above us
```

Run the compensation **synchronously in the same frame** as the state change, so
no intermediate position is ever painted. With Lenis active, apply it through
Lenis (`lenis.scrollTo(target, { immediate: true })`) rather than
`window.scrollBy`, or Lenis's internal target and the real scroll position
desynchronise and the next wheel event snaps back.

## Behaviour contract

| Rule | Requirement |
|---|---|
| **Trigger line** | An episode auto-opens when its head crosses a focus line at **40% of viewport height**. Not on first intersection — that fires far too early for a tall episode. |
| **One at a time** | Unchanged. `openIndex` stays a single signal. |
| **User intent wins** | Once the visitor presses an episode head, **auto-open suspends**. It resumes when the focus line reaches **the episode the reader chose**. An explicit choice must never be undone by the next scroll tick. *(Corrected 2026-09-11. This line used to read "a different episode's focus line", which defeats its own rule: the next focus report is always a different episode, so every press would be undone on the following tick. The build was always right; the wording was wrong.)* |
| **`next()` is exempt** | `next()` already opens and scrolls. It must not race the observer. Suspend auto-open for the duration of that programmatic scroll. |
| **Never auto-close the last** | Scrolling past the final episode leaves it open, never collapses the reel to nothing. |
| **Never steal focus** | Auto-open changes `data-open` and `aria-expanded`. It must **not** move focus and must not call `scrollIntoView`. The visitor is already scrolling; moving them is scroll hijacking, which `BRIEF.md` §4 lists as an anti-goal. |
| **`aria-expanded`** | Tracks auto-open exactly as it tracks a click. No special case. |

## Gating

| Condition | Behaviour |
|---|---|
| SSR / prerender | No observer. `openIndex` stays 0. Unchanged. |
| JS disabled | Unchanged — `<noscript>` forces every body open. |
| `prefers-reduced-motion: reduce` | **Ruled 2026-09-11 — see below.** No observer is constructed, and **every episode renders open**. |

## Motion ruling — `/impeccable animate`, 2026-09-11

Three questions were carried here; all three are answered.

**Reduced motion opens every episode.** Measured against the built SSR page:
the reduced-motion reader reached the end of the reel still on episode 00, with
zero automatic opens — they were being given less *product*, not less motion.
Auto-open with instant transitions was rejected as the fix, because a full
body-height collapse would then land in a single uncorrected frame. Opening
everything is BRIEF.md §5's own answer for the reader without JavaScript, and it
earns its place for the same reasons: nothing collapses, so nothing shifts, and
the reel reads end to end by scrolling alone. It is state-based
(`Reel.allOpen`), not CSS-based, so `aria-expanded` stays honest — unlike the
no-JS path, which can only reach the CSS.

**The focus line stays at 40%.** Nothing measured argues against it.

**Handover overlap: unchanged, and carried into `/impeccable audit`.** The
uncorrected shift measured at most 66px on desktop, because `showEpisode`'s
`offScreen` guard only corrects a collapse that is *fully* above the fold. That
is a real question, but it is a layout-shift question, not a motion one.

**One defect found and fixed here.** `next()` called
`scrollIntoView({ behavior: 'smooth' })` directly, which animated identically in
both motion modes: a JS `behavior` argument overrides the global
`scroll-behavior: auto !important` reset. It now goes through `ScrollPort.to`,
which glides via Lenis when Lenis is running and jumps instantly when it is not
— and "not" is exactly the reduced-motion case, because `initSmoothScroll` never
constructs Lenis then. This also closes handoff trap #5: the DOM is no longer
scrolled behind Lenis's back.

## Implementation shape

New file `src/app/motion/episode-focus.ts` — a directive or a small service that
owns the observer and reports "episode I is at the focus line". `Reel` consumes
it and applies the suspension rules. **Do not put the observer inside
`EpisodeCard`** — the suspension state is reel-wide, and an observer per card
cannot see it.

`reveal.ts` is the pattern to mirror: `afterNextRender`, `matchMedia` check,
`IntersectionObserver`, `destroyRef.onDestroy(() => io.disconnect())`.

Use `rootMargin` to express the focus line, e.g. `-40% 0px -60% 0px`, so the
observer fires on the line rather than on any overlap.

## Tests (`reel.spec.ts`)

1. Focus-line callback for index 2 sets `openIndex` to 2 and `aria-expanded` moves with it.
2. After a head press, a focus-line callback for a different index is **ignored**.
3. Suspension lifts after the documented resume condition.
4. `next()` does not leave auto-open suspended permanently.
5. Reduced motion: no observer is constructed at all, and every episode renders open.
   `scroll-port.spec.ts` covers the port's two branches; `next()` is asserted to route
   through it rather than at the DOM.
6. Collapse compensation: given a stub element whose `top` is negative, the scroll
   adjustment is called with the measured delta. Given a positive `top`, it is not called.

## Acceptance

- [ ] Scrolling the reel top to bottom on Chrome, Firefox **and Safari** produces no visible jump
- [ ] Pressing a head then scrolling one notch does not reopen something else
- [ ] Keyboard-only operation is byte-for-byte unchanged from today
- [x] Reduced motion behaves per impeccable's ruling
- [ ] `pnpm test` green; new tests fail if the suspension rule is removed
