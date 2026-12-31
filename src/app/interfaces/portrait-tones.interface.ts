/** The portrait read into the grain grid, one value per cell. */
export interface PortraitTones {
  readonly tone: Float32Array;
  /** How much of the cell the portrait covers, 0..1. */
  readonly cover: Float32Array;
}
