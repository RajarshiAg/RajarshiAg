/** How a scene spends its scroll. Lengths are in screens. */
export interface SceneTiming {
  /** Scroll over which the text comes and goes. */
  readonly play: number;
  /** Stretches where the text stands still to be read while the picture moves on.
   *  `at` is the point in the text's own progress, in order. */
  readonly holds: readonly { readonly at: number; readonly screens: number }[];
}
