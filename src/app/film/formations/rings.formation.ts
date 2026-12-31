import type { Formation } from '../../types/formation';
import { TAU, fract, smoothstep } from '../math.film';

const INNER_FROM_SEED = 0.57;
const OUTER_VALUE = 0.92;
const INNER_VALUE = 0.91;
const OUTER_RADIUS = 0.95;
const INNER_RADIUS = 0.715;
const TRACKS = 6;
const TRACK_SPREAD = 0.13;

/** A light runs start to end along the filled arc, its tail behind it. */
function runningLight(ring: number, along: number, value: number, progress: number): number {
  const behind = fract(progress * 2.6 + ring * 0.5 - along / value);
  return Math.exp(-behind * 6) * smoothstep(0, 0.02, behind) * smoothstep(0.2, 0.36, progress);
}

// Funds extraction. Two rings, drawn to the measured recall and precision.
// Each arc is at its true length by the time its label is up, then only light moves.
export const rings: Formation = (index, share, seed, progress, grain) => {
  const ring = seed.d < INNER_FROM_SEED ? 0 : 1;
  const value = ring ? INNER_VALUE : OUTER_VALUE;
  const angle = seed.a * TAU;
  const radius = ring ? INNER_RADIUS : OUTER_RADIUS;
  const track = Math.floor(seed.b * TRACKS) / (TRACKS - 1) - 0.5;
  const drawn = value * (ring ? smoothstep(0.06, 0.3, progress) : smoothstep(0, 0.2, progress));
  const filled = seed.a < drawn;
  const lit = filled ? runningLight(ring, seed.a, value, progress) : 0;
  const distance = radius + track * (TRACK_SPREAD + lit * 0.05);
  grain.x = Math.sin(angle) * distance;
  grain.y = -Math.cos(angle) * distance;
  grain.size = filled ? 0.95 + lit * 0.3 : 0.65;
  grain.brightness = filled
    ? 0.6 + 0.08 * Math.sin(angle * 40 - progress * 40 + track * 5) + lit * 0.5
    : 0.2;
};
