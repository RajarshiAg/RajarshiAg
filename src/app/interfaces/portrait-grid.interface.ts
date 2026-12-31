/** The grain grid the portrait is read into. */
export interface PortraitGrid {
  readonly columns: number;
  readonly rows: number;
  /** Width of the stage in pixels. */
  readonly width: number;
  /** Rows of the landing picture. A phone's grid runs on below it. */
  readonly pictureRows: number;
}
