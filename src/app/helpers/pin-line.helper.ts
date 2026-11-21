/** A sub-pixel allowance, so an element scrolled exactly onto the line — by
 *  Next, or by Lenis settling on a fraction — counts as having reached it. */
const TOLERANCE_PX = 1;

/**
 * The pin line in px from the top of the viewport: the bottom edge of a sticky
 * section rule, where an open episode holds (BRIEF.md §6).
 *
 * CSS owns the number. `--stage-top` is registered as a `<length>`, so its
 * computed value is already resolved to px — including the nav's measured
 * height, which it publishes over the stylesheet's estimate.
 *
 * Browser-only.
 */
export function pinLine(): number {
  return cssLength('--stage-top');
}

/** A root length token in px. It must be registered as a `<length>` with
 *  `@property`, or its computed value stays unresolved (`40svh`). */
export function cssLength(name: string): number {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
}

/** Has the top of `element` reached `line`? */
export function hasReached(element: HTMLElement, line: number): boolean {
  return element.getBoundingClientRect().top <= line + TOLERANCE_PX;
}

/**
 * The last of `elements` whose top has reached `line`, or -1 if none has. The
 * elements follow on from one another down the page, so this is the one being
 * read — however far the page moved since the last look.
 */
export function lastReached(elements: readonly HTMLElement[], line: number): number {
  let found = -1;
  elements.forEach((element, index) => {
    if (hasReached(element, line)) found = index;
  });
  return found;
}
