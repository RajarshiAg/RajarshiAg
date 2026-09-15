/**
 * Has the reader asked for less movement?
 *
 * Every motion in BRIEF.md §6 is gated on this, so the query lives in one place:
 * a motion that gets the string subtly wrong fails open and moves anyway.
 * Browser-only — call from `afterNextRender` or another browser-only path.
 */
export function prefersReducedMotion(): boolean {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}
