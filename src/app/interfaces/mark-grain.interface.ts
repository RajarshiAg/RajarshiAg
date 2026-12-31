/** One grain of the play mark: its place in each shape, from the mark's centre, and its seed. */
export interface MarkGrain {
  readonly playX: number;
  readonly playY: number;
  readonly pauseX: number;
  readonly pauseY: number;
  readonly seed: number;
}
