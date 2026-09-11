/** Below this, a shift is rounding noise rather than a jump worth correcting. */
const THRESHOLD_PX = 1;

/**
 * How far the page must scroll to hold an anchor element visually still across
 * a layout change. This is the opposite of BRIEF.md §4's anti-goal — "scroll
 * hijacking ... it may never take the scrollbar" — because it exists to leave
 * the reader where they were, not to move them somewhere.
 *
 * Measure one element's viewport-relative top either side of the change and
 * pass both. `null` means leave the scroll position alone.
 */
export function scrollCorrection(beforeTop: number, afterTop: number): number | null {
  const delta = afterTop - beforeTop;
  return Math.abs(delta) < THRESHOLD_PX ? null : delta;
}
