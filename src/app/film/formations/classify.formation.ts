import type { Formation } from '../../types/formation';
import type { GrainSeed } from '../../interfaces/grain-seed.interface';
import type { Grain } from '../../interfaces/grain.interface';
import { TAU, clamp, fract, hash, mix, smoothstep } from '../math.film';

/** Where the three checks stand, cheapest first, left to right. */
const GATE_X = [-0.72, -0.1, 0.52];
const RING_RADIUS = [0.7, 0.5, 0.32];
const MIDLINE_Y = -0.2;
/** Grains along one side of a tile. */
const TILE_SIDE = 3;
const TILE_GRAINS = TILE_SIDE * TILE_SIDE;
const TILE_SPACING = 0.026;

/** One grain of a ring that stands for a check. */
function ringGrain(seed: GrainSeed, progress: number, grain: Grain): void {
  const ring = Math.floor(seed.b * 3);
  const angle = seed.a * TAU;
  const radius = RING_RADIUS[ring];
  grain.x = GATE_X[ring] + Math.cos(angle) * radius * 0.2;
  grain.y = MIDLINE_Y + Math.sin(angle) * radius + (seed.c - 0.5) * 0.02;
  grain.size = 0.9;
  // a glint runs round each ring as it reads what passes
  grain.brightness =
    (Math.cos(angle) > 0 ? 0.9 : 0.5) +
    0.4 * Math.max(0, Math.cos(angle - progress * 14 - ring * 1.6)) ** 8;
}

/** The check that says no to an item, 0..2, or 3 for one that passes them all. */
function rejectingGate(chance: number): number {
  return chance < 0.48 ? 0 : chance < 0.77 ? 1 : chance < 0.88 ? 2 : 3;
}

/** How far from the midline the stream spreads at `x`. */
function streamHalfWidth(x: number): number {
  return mix(mix(0.62, 0.4, smoothstep(-0.95, -0.45, x)), 0.1, smoothstep(-0.2, 0.75, x));
}

// 3. Classification. A yes or no about each item, cheapest test first.
export const classify: Formation = (index, share, seed, progress, grain) => {
  const slot = index % 8;
  if (slot === 0) {
    ringGrain(seed, progress, grain);
    return;
  }
  // two grains in seven pack nine to a tile: whole items you can follow to a verdict
  const isTile = slot < 3;
  const tileGrain = Math.floor(index / 8) * 2 + slot - 1;
  const tileId = Math.floor(tileGrain / TILE_GRAINS);
  const cell = tileGrain % TILE_GRAINS;
  // the grains of one tile share their random numbers, so they travel together
  const offset = isTile ? hash(tileId, 1) : seed.a;
  const height = isTile ? hash(tileId, 2) : seed.b;
  const chance = isTile ? hash(tileId, 3) : seed.c;
  const variance = isTile ? hash(tileId, 4) : seed.d;
  const gate = rejectingGate(chance);

  let x = -1.8 + fract(offset + progress * (1.1 + variance * 0.25)) * 3.7;
  const halfWidth = streamHalfWidth(x);
  const lane = Math.round((height * 2 - 1) * 2) / 2;
  let y =
    MIDLINE_Y +
    mix(
      (height * 2 - 1) * halfWidth,
      lane * 0.1 + (isTile ? 0 : (variance - 0.5) * 0.02),
      smoothstep(0.4, 0.8, x),
    );
  y += Math.sin(x * 5 + height * 9 + progress * 6) * 0.08 * smoothstep(0.4, -1.2, x);
  let brightness = isTile ? 0.72 : 0.26 + variance * 0.22;
  let spin = 0;

  if (gate < 3 && x > GATE_X[gate]) {
    // turned away: it slows, drops and tumbles
    const past = x - GATE_X[gate];
    x = GATE_X[gate] + past * (0.3 + variance * 0.35);
    y += past * past * 1.7 + past * 0.25;
    spin = past * (height > 0.5 ? 4 : -4);
    // gone before the text that sits under the picture on a phone
    brightness *= clamp(1.15 - past * 0.85) * smoothstep(1.35, 0.6, y);
  } else if (gate === 3) {
    brightness = mix(brightness, 1.1, smoothstep(-0.5, 0.6, x));
  }

  if (isTile) {
    const across = ((cell % TILE_SIDE) - 1) * TILE_SPACING;
    const down = (Math.floor(cell / TILE_SIDE) - 1) * TILE_SPACING;
    x += across * Math.cos(spin) - down * Math.sin(spin);
    y += across * Math.sin(spin) + down * Math.cos(spin);
  }
  grain.brightness = brightness * smoothstep(-1.25, -0.85, x);
  grain.x = x;
  grain.y = y;
  grain.size = isTile || gate === 3 ? 1.15 : 0.85;
};
