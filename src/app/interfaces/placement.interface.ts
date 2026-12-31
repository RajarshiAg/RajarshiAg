/** Where the photograph lies on the grid, in cells. */
export interface Placement {
  x: number;
  y: number;
  width: number;
  height: number;
  /** The share of the height over which the bottom edge fades away. */
  melt: number;
}
