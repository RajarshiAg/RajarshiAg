/** The grid of grains a portrait is sampled onto. */
export interface PortraitGrid {
  columns: number;
  rows: number;
  /** Width and height of one grid cell, in CSS pixels. */
  cell: number;
  phone: boolean;
}
