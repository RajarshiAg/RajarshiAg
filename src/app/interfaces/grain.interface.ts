/** Where one grain stands in a picture. x and y run -1..1 across the picture's box. */
export interface Grain {
  x: number;
  y: number;
  size: number;
  brightness: number;
}
