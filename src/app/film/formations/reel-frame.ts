import { TAU, clamp, fract, gauss, hash, mix, smoothstep } from '../math.film';

// Each frame is a small sketch of one of the eight episodes that follow.
// u runs across a frame and v down it, both around its centre.

/** The sketches that are round are drawn in u widened by this much. */
const ROUND_ASPECT = 1.16;
const WALL_HALF_WIDTH = 0.022;
const WALL_LEFT = -0.26;
const WALL_MIDDLE = 0;
const WALL_RIGHT = 0.26;

/** Distance from the frame's centre, with u widened so circles stay round. */
function radius(u: number, v: number): number {
  return Math.hypot(u * ROUND_ASPECT, v);
}

/** The angle around the frame's centre in turns, 0..1. */
function turns(u: number, v: number): number {
  return fract(Math.atan2(u * ROUND_ASPECT, -v) / TAU);
}

/** The value stream and the place where it chokes. */
function chokeSketch(u: number, v: number, progress: number): number {
  const halfWidth = 0.4 * (1 - 0.78 * gauss(u, 0.08, 0.2));
  const across = v / halfWidth;
  if (!(Math.abs(across) < 1 && fract(across * 2.5 + 0.25) < 0.5)) return 0;
  return fract(u * 2 - progress * 5) < 0.4 ? 1 : 0.6;
}

/** Three bars that light in turn. */
function stepsSketch(u: number, v: number, progress: number): number {
  const bar = Math.floor((v + 0.45) / 0.3);
  if (!(Math.abs(u) < 0.36 && fract((v + 0.45) / 0.3) < 0.66)) return 0;
  return Math.floor(fract(progress * 3) * 3) === bar ? 1 : 0.55;
}

function onFunnelWall(u: number): boolean {
  return (
    Math.abs(u - WALL_LEFT) < WALL_HALF_WIDTH ||
    Math.abs(u - WALL_MIDDLE) < WALL_HALF_WIDTH ||
    Math.abs(u - WALL_RIGHT) < WALL_HALF_WIDTH
  );
}

/** A narrowing channel crossed by three walls. */
function funnelSketch(u: number, v: number, progress: number): number {
  const halfWidth = mix(0.4, 0.05, smoothstep(-0.4, 0.35, u));
  if (onFunnelWall(u)) return Math.abs(v) < halfWidth + 0.06 ? 1 : 0;
  return Math.abs(v) < halfWidth && fract(u * 6 - progress * 8) < 0.6 ? 0.6 : 0;
}

/** A hub with six arms turning around it. */
function hubSketch(u: number, v: number, progress: number): number {
  const distance = radius(u, v);
  const arm = fract(turns(u, v) * 6 - progress * 2);
  if (distance < 0.13) return 1;
  if (Math.hypot(distance - 0.33, (arm - 0.5) * 0.34) < 0.075) return 0.9;
  return distance < 0.3 && Math.abs(arm - 0.5) * distance < 0.024 ? 0.5 : 0;
}

/** Ragged lines on the left, tidy ones on the right. */
function columnsSketch(u: number, v: number): number {
  const line = Math.floor((v + 0.4) * 7.5);
  if (Math.abs(v) > 0.4 || fract((v + 0.4) * 7.5) > 0.55) return 0;
  if (u < 0) return u > -0.4 && u < -0.4 + 0.24 + hash(line, 5) * 0.14 ? 0.5 : 0;
  return u > 0.1 && u < 0.4 && line % 2 === 0 ? 1 : 0;
}

/** Five streams that join into one, then pass a gate. */
function mergeSketch(u: number, v: number, progress: number): number {
  const stream = Math.round(clamp(v / Math.max(0.02, 0.17 * smoothstep(-0.3, 0.2, u)), -2, 2));
  const streamY = stream * 0.17 * smoothstep(-0.3, 0.2, u);
  if (u > 0.26 && u < 0.4) return Math.abs(v - streamY) < 0.06 ? 1 : 0;
  if (!(u > -0.42 && u < 0.26 && Math.abs(v - streamY) < 0.026)) return 0;
  return fract(u * 2 - progress * 5) < 0.4 ? 0.95 : 0.55;
}

/** A ring with a part moving through it. */
function socketSketch(u: number, v: number, progress: number): number {
  if (Math.abs(radius(u, v) - 0.34) < 0.035) return 1;
  return Math.hypot(u * ROUND_ASPECT + 0.42 - fract(progress * 2) * 0.84, v) < 0.1 ? 0.7 : 0;
}

/** Two open rings. */
function openRingsSketch(u: number, v: number): number {
  const distance = radius(u, v);
  const angle = turns(u, v);
  if (Math.abs(distance - 0.36) < 0.04) return angle < 0.92 ? 1 : 0.2;
  if (Math.abs(distance - 0.22) < 0.04) return angle < 0.91 ? 0.7 : 0.2;
  return 0;
}

/** How bright the sketch in frame `frame` (0..7) is at (u, v). */
export function reelFrame(frame: number, u: number, v: number, progress: number): number {
  if (frame === 0) return chokeSketch(u, v, progress);
  if (frame === 1) return stepsSketch(u, v, progress);
  if (frame === 2) return funnelSketch(u, v, progress);
  if (frame === 3) return hubSketch(u, v, progress);
  if (frame === 4) return columnsSketch(u, v);
  if (frame === 5) return mergeSketch(u, v, progress);
  if (frame === 6) return socketSketch(u, v, progress);
  return openRingsSketch(u, v);
}
