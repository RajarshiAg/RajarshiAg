import type { Formation } from '../../types/formation';
import type { GrainSeed } from '../../interfaces/grain-seed.interface';
import type { Grain } from '../../interfaces/grain.interface';
import { TAU, clamp, fract, smoothstep } from '../math.film';

/** One grain in this many draws the socket; the rest are shared between the models. */
const GROUPS = 5;
const SOCKET_GROUP = 4;

/** Half the width of the socket's inner square, and the gap to its outer one. */
const SOCKET_HALF = 0.56;
const SOCKET_GAP = 0.07;
const SOCKET_SHARE = 0.45;
/** Half the length of the notch cut into the socket's upright sides. */
const NOTCH_HALF = 0.72;

/** Distance between one model and the next in the queue. */
const MODEL_SPACING = 1.32;

/** A grain of the socket's square frame, which never moves. */
function placeFrame(seed: GrainSeed, grain: Grain): void {
  const along = seed.a * 4;
  const side = Math.floor(along);
  const offset = (along - side) * 2 - 1;
  const half = SOCKET_HALF + (seed.b < 0.5 ? 0 : SOCKET_GAP);
  grain.x = side % 2 ? (side === 1 ? half : -half) : offset * half;
  grain.y = side % 2 ? offset * half : side === 0 ? -half : half;
  if (side % 2 && Math.abs(offset) < NOTCH_HALF)
    grain.y = Math.sign(offset || 1) * half * (0.72 + 0.28 * Math.abs(offset));
  grain.brightness = 1.05;
}

/** A grain of the rails that run past above and below the socket. */
function placeRail(seed: GrainSeed, progress: number, grain: Grain): void {
  grain.x = -1.05 + (seed.a - 0.5) * 4.1;
  grain.y = (seed.d < 0.5 ? -1 : 1) * (0.8 + Math.floor(seed.b * 3) * 0.035);
  grain.brightness = fract(seed.a * 9 - progress * 3) < 0.25 ? 0.95 : 0.35;
}

/** The stripes that tell the four models apart, as a phase at a point inside one. */
function stripePhase(model: number, x: number, y: number): number {
  if (model === 0) return Math.hypot(x, y) * 9;
  if (model === 1) return y * 9;
  if (model === 2) return (x + y) * 9;
  return x * 9;
}

/** A grain of one of the four models: a disc, a square, a diamond and a triangle. */
function placeModel(model: number, seed: GrainSeed, progress: number, grain: Grain): void {
  const swapped =
    smoothstep(0.14, 0.27, progress) +
    smoothstep(0.36, 0.49, progress) +
    smoothstep(0.58, 0.71, progress);
  const centre = (model - swapped) * MODEL_SPACING;
  let x = seed.a * 2 - 1;
  let y = seed.b * 2 - 1;
  if (model === 0) {
    const radius = Math.sqrt(seed.b);
    const angle = seed.a * TAU;
    x = Math.cos(angle) * radius;
    y = Math.sin(angle) * radius;
  }
  if (model === 1) {
    x *= 0.86;
    y *= 0.86;
  }
  if (model === 2) {
    const half = (x + y) / 2;
    y = (x - y) / 2;
    x = half;
    x *= 1.15;
    y *= 1.15;
  }
  if (model === 3) {
    y = Math.sqrt(seed.b) * 2 - 1;
    x = (seed.a * 2 - 1) * ((y + 1) / 2) * 1.1;
    y *= 0.9;
  }
  const near = 1 - clamp(Math.abs(centre) / 1.1);
  const scale = 0.32 + 0.1 * near;
  grain.x = centre + x * scale;
  grain.y = y * scale;
  const stripe = stripePhase(model, x, y);
  grain.brightness =
    (0.28 + 0.34 * (0.5 + 0.5 * Math.sin(stripe - progress * 14))) *
    (0.7 + near * 0.95) *
    smoothstep(1.0, 0.6, centre);
}

// Belief 4. The socket stays. The model inside is changed three times.
export const swap: Formation = (index, _share, seed, progress, grain) => {
  const group = index % GROUPS;
  grain.size = 1;
  if (group !== SOCKET_GROUP) placeModel(group, seed, progress, grain);
  else if (seed.c < SOCKET_SHARE) placeFrame(seed, grain);
  else placeRail(seed, progress, grain);
};
