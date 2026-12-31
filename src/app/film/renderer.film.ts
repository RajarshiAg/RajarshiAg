import type { GrainRenderer } from '../interfaces/grain-renderer.interface';
import { createCanvasRenderer } from './canvas-renderer.film';
import { createWebglRenderer } from './webgl-renderer.film';

/** WebGL where it works, a 2D canvas where it does not, null where neither does. */
export function createGrainRenderer(canvas: HTMLCanvasElement): GrainRenderer | null {
  return createWebglRenderer(canvas) ?? createCanvasRenderer(canvas);
}
