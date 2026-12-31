import type { Formation } from '../../types/formation';
import type { GrainSeed } from '../../interfaces/grain-seed.interface';
import type { Grain } from '../../interfaces/grain.interface';
import { TAU, clamp, fract, hash, mix, smoothstep } from '../math.film';

/** Where the three checks stand, cheapest first, left to right. */
const GATE_X = [-0.72, -0.1, 0.52];
const RING_RADIUS = [0.7, 0.5, 0.32];
const MIDLINE_Y = -0.2;
/** Few enough items that each can be followed to its verdict. */
const ITEMS = 84;
const ITEM_WIDTH = 0.1;
const ITEM_HEIGHT = 0.13;
/** Steps that spread the items evenly along and across the stream. */
const ALONG = 0.61803399;
const ACROSS = 0.75487767;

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

/** Whether a point of an item, in -0.5..0.5 each way, is on a line of its text. */
function onText(across: number, down: number): boolean {
  return Math.abs(across) < 0.34 && Math.floor((down + 0.5) * 7) % 2 === 1;
}

// 3. Classification. A yes or no about each item, cheapest test first.
export const classify: Formation = (index, share, seed, progress, grain) => {
  const slot = index % 8;
  if (slot === 0) {
    ringGrain(seed, progress, grain);
    return;
  }
  // The grains of one item share its numbers, so they travel together as a page.
  const item = (index - Math.floor(index / 8) - 1) % ITEMS;
  const height = fract(item * ACROSS);
  const variance = hash(item, 4);
  const gate = rejectingGate(hash(item, 3));

  let x = -1.8 + fract(item * ALONG + progress * 1.2) * 3.7;
  const lane = Math.round((height * 2 - 1) * 2) / 2;
  let y =
    MIDLINE_Y + mix((height * 2 - 1) * streamHalfWidth(x), lane * 0.12, smoothstep(0.4, 0.8, x));
  y += Math.sin(x * 5 + height * 9 + progress * 6) * 0.05 * smoothstep(0.4, -1.2, x);
  const across = seed.a - 0.5;
  const down = seed.b - 0.5;
  let brightness = 0.78;
  let spin = 0;

  if (gate < 3 && x > GATE_X[gate]) {
    // turned away: it slows, drops and tumbles
    const past = x - GATE_X[gate];
    x = GATE_X[gate] + past * (0.3 + variance * 0.35);
    y += past * past * 1.7 + past * 0.25;
    spin = past * (height > 0.5 ? 4 : -4);
    // gone before the text that sits under the picture on a phone
    brightness *= clamp(0.85 - past * 0.7) * smoothstep(1.35, 0.6, y);
  } else if (gate === 3) {
    brightness = mix(brightness, 1.15, smoothstep(-0.5, 0.6, x));
  }

  if (onText(across, down)) brightness *= 0.5;
  const right = across * ITEM_WIDTH;
  const below = down * ITEM_HEIGHT;
  grain.x = x + right * Math.cos(spin) - below * Math.sin(spin);
  grain.y = y + right * Math.sin(spin) + below * Math.cos(spin);
  grain.brightness = brightness * smoothstep(-1.25, -0.85, x);
  grain.size = 1;
};
