/** One colour on the ramp a grain takes as it brightens. */
export interface RampStop {
  readonly at: number;
  /** Red, green and blue, 0..255. */
  readonly colour: readonly [number, number, number];
}
