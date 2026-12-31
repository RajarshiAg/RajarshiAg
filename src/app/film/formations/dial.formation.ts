import type { Formation } from '../../types/formation';
import type { GrainSeed } from '../../interfaces/grain-seed.interface';
import type { Grain } from '../../interfaces/grain.interface';
import { TAU, clamp, mix, smoothstep } from '../math.film';

const SHARE_TAKEN = 0.9;
const CLOSE_FROM = 0.2;
const CLOSE_TO = 0.74;

const TICK_EVERY = 7;
const HAND_EVERY = 11;
const TICK_COUNT = 60;
const LONG_TICK_EVERY = 5;
const HAND_LENGTH = 0.84;

/** How far past the hand, in radians, a face grain takes to fall fully. */
const FALL_SPAN = 1.1;

/** A grain on one of the sixty marks around the rim. */
function placeTick(seed: GrainSeed, open: number, grain: Grain): void {
  const tick = Math.floor(seed.a * TICK_COUNT);
  const angle = (tick / TICK_COUNT) * TAU;
  const radius = mix(tick % LONG_TICK_EVERY ? 0.93 : 0.86, 1, seed.b);
  grain.brightness = angle <= open + 0.01 ? 1.05 : 0.38;
  placeOnDial(angle, radius, grain);
}

/** A grain on the hand, which marks where the remaining share ends. */
function placeHand(seed: GrainSeed, open: number, grain: Grain): void {
  const radius = seed.b * HAND_LENGTH;
  grain.brightness = 1.15;
  placeOnDial(open, radius, grain);
}

/** A grain of the face, which drops out of the dial once the hand has passed it. */
function placeFace(seed: GrainSeed, open: number, progress: number, grain: Grain): void {
  const angle = seed.a * TAU;
  const radius = 0.1 + Math.sqrt(seed.b) * 0.7;
  const gone = clamp((angle - open) / FALL_SPAN);
  grain.brightness = 0.5 + 0.35 * (0.5 + 0.5 * Math.sin(radius * 34 - progress * 16));
  if (gone > 0) {
    const fall = gone * gone;
    grain.x = Math.sin(angle) * radius * (1 + fall * 0.35) + (seed.c - 0.5) * fall * 0.7;
    grain.y = -Math.cos(angle) * radius + fall * 1.35;
    grain.brightness *= 1 - gone * gone;
    return;
  }
  placeOnDial(angle, radius, grain);
}

/** Angles run clockwise from twelve o'clock. */
function placeOnDial(angle: number, radius: number, grain: Grain): void {
  grain.x = Math.sin(angle) * radius;
  grain.y = -Math.cos(angle) * radius;
}

// Belief 3. The analyst's share of the dial falls away until a tenth is left.
export const dial: Formation = (index, _share, seed, progress, grain) => {
  const open = TAU * (1 - SHARE_TAKEN * smoothstep(CLOSE_FROM, CLOSE_TO, progress));
  grain.size = 1;
  if (index % TICK_EVERY === 0) placeTick(seed, open, grain);
  else if (index % HAND_EVERY === 0) placeHand(seed, open, grain);
  else placeFace(seed, open, progress, grain);
};
