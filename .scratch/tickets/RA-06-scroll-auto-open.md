# RA-06 — Scroll-driven episode auto-open

**Size** L · **Spec** `../specs/SPEC-01-scroll-auto-open.md`
**Owner ruling 2026-09-11:** build it per `BRIEF.md` §6 **and** escalate refinement to `/impeccable animate`.

The build shipped click/keyboard only per plan Task 6. The brief is the contract
and it says episodes open on entry. Build it.

The build's caution was well founded and the spec keeps it: auto-opening N closes
N−1, and if N−1 is above the fold the document shrinks and the page jumps.
Chrome and Firefox have scroll anchoring; **Safari does not**. So the spec
requires hand-measured scroll compensation in the same frame, applied through
Lenis when Lenis is live.

Non-negotiable behaviour: **a press suspends auto-open**. An explicit choice is
never undone by the next scroll tick. And auto-open never moves focus and never
calls `scrollIntoView` — that would be the scroll hijacking `BRIEF.md` §4 forbids.

New `src/app/motion/episode-focus.ts`; the observer belongs to `Reel`, not to
`EpisodeCard`, because suspension is reel-wide. Mirror `motion/reveal.ts`.

Six new tests in `reel.spec.ts`, listed in the spec.

**Blocked on:** `/impeccable animate` for reduced-motion behaviour, the 40% focus
line, and whether a brief two-open overlap is wanted. Spec assumes the
conservative answer for each so implementation is not held up.
