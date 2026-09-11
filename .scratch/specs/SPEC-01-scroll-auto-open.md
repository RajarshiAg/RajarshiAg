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
| **User intent wins** | Once the visitor presses an episode head, **auto-open suspends**. It resumes only after the visitor has scrolled past a different episode's focus line under their own power. An explicit choice must never be undone by the next scroll tick. |
| **`next()` is exempt** | `next()` already opens and scrolls. It must not race the observer. Suspend auto-open for the duration of that programmatic scroll. |
| **Never auto-close the last** | Scrolling past the final episode leaves it open, never collapses the reel to nothing. |
| **Never steal focus** | Auto-open changes `data-open` and `aria-expanded`. It must **not** move focus and must not call `scrollIntoView`. The visitor is already scrolling; moving them is scroll hijacking, which `BRIEF.md` §4 lists as an anti-goal. |
| **`aria-expanded`** | Tracks auto-open exactly as it tracks a click. No special case. |

## Gating

| Condition | Behaviour |
|---|---|
| SSR / prerender | No observer. `openIndex` stays 0. Unchanged. |
| JS disabled | Unchanged — `<noscript>` forces every body open. |
| `prefers-reduced-motion: reduce` | **Open question — see below.** Default in this spec: auto-open is **disabled**, click/keyboard only. |

**Escalate to `/impeccable animate`:** reduced-motion behaviour is a design call,
not a build call. Auto-open is a content reveal, not strictly a motion, so an
argument exists for keeping it and only killing the `0fr → 1fr` transition. This
spec picks the conservative reading (disable) so the work is not blocked; the
final answer is impeccable's. Also for impeccable: whether the focus line is at
40%, and whether the previous episode should collapse at all or the reel should
allow a brief two-open overlap during the handover.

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
5. Reduced motion: no observer is constructed at all.
6. Collapse compensation: given a stub element whose `top` is negative, the scroll
   adjustment is called with the measured delta. Given a positive `top`, it is not called.

## Acceptance

- [ ] Scrolling the reel top to bottom on Chrome, Firefox **and Safari** produces no visible jump
- [ ] Pressing a head then scrolling one notch does not reopen something else
- [ ] Keyboard-only operation is byte-for-byte unchanged from today
- [ ] Reduced motion behaves per impeccable's ruling
- [ ] `pnpm test` green; new tests fail if the suspension rule is removed
