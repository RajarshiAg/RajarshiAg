/** Draws the grain field: four numbers per grain (x, y, size, brightness) in CSS pixels. */
export interface GrainRenderer {
  resize(width: number, height: number, pixelRatio: number): void;
  draw(data: Float32Array, count: number): void;
  dispose(): void;
}
