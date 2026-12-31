/** One frame of the film: a scene travelling to another. */
export interface Shot {
  from: number;
  fromProgress: number;
  to: number;
  toProgress: number;
  /** How far the grains have travelled from `from` to `to`, 0..1. */
  travel: number;
}
