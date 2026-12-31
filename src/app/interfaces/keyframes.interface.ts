/** How one line of text moves through its scene. Each list has one entry per stop. */
export interface Keyframes {
  /** Scene progress, 0..1, rising. */
  readonly stops: readonly number[];
  readonly opacity: readonly number[];
  /** Vertical offset in pixels. */
  readonly y: readonly number[];
}
