import type { Formation } from '../../types/formation';
import type { Grain, GrainSeed } from '../../interfaces';
import { TAU, clamp, fract, mix, smoothstep } from '../math.film';

/** Height of each sieve, top first. */
const SIEVE = [-0.5, 0.12, 0.7];
/** Radius of each sieve, top first. */
const SIEVE_R = [0.98, 0.56, 0.24];
/** One grain in this many draws the sieves; the rest are records falling through. */
const RIM_EVERY = 6;
/** Which sieve a rim grain draws; wider sieves get more grains. */
const SIEVE_OF_RIM_GRAIN = [0, 0, 0, 1, 1, 2];
/** How much a circle is squashed to read as a disc seen from the side. */
const FLATTEN = 0.2;

/** A grain on a sieve's rim or mesh, turning slowly; neighbours turn opposite ways. */
function drawSieve(seed: GrainSeed, progress: number, grain: Grain): void {
  const sieve = SIEVE_OF_RIM_GRAIN[Math.floor(seed.b * 6)];
  const onRim = seed.c < 0.5;
  const ring = onRim ? 1 : Math.ceil(seed.c * 6) / 6;
  const angle = seed.a * TAU + progress * 1.5 * (sieve % 2 ? -1 : 1);
  grain.x = Math.cos(angle) * SIEVE_R[sieve] * ring;
  grain.y = SIEVE[sieve] + Math.sin(angle) * SIEVE_R[sieve] * ring * FLATTEN;
  grain.size = 0.9;
  grain.brightness = onRim ? 0.95 : 0.45;
}

/** A record falling until it passes through, or is caught by one of the first two sieves. */
function drawRecord(seed: GrainSeed, progress: number, grain: Grain): void {
  const around = seed.a * TAU;
  const stop = seed.c < 0.62 ? 0 : seed.c < 0.9 ? 1 : 2;
  const fall = fract(seed.b + progress * (1.5 + seed.d * 0.7));
  let y = -1.25 + fall * 2.55;
  const limit = SIEVE[stop];
  // The stream narrows to fit each sieve below.
  const radius =
    Math.sqrt(seed.d) *
    mix(mix(0.92, 0.5, smoothstep(-0.62, -0.2, y)), 0.18, smoothstep(0, 0.45, y));
  let x = Math.cos(around) * radius;
  let depth = Math.sin(around) * radius * FLATTEN;
  grain.brightness = 0.4 + seed.d * 0.3 + (stop === 2 ? 0.5 : 0);
  if (stop < 2 && y > limit) {
    const over = y - limit;
    const sieveRadius = SIEVE_R[stop];
    // Slides to the rim, tips over it and drops as a curtain.
    const slide = smoothstep(0, 0.3, over);
    const drop = Math.max(0, over - 0.22);
    const out =
      mix(radius, sieveRadius * (0.96 + seed.d * 0.06), slide) + 0.2 * (1 - Math.exp(-drop * 3));
    x = Math.cos(around) * out;
    depth = Math.sin(around) * out * FLATTEN;
    y = limit + drop * drop * 1.5;
    grain.brightness *= clamp(1.1 - over * 0.85);
  }
  grain.x = x;
  grain.y = y + depth;
  grain.size = stop === 2 ? 1.15 : 0.9;
  // Fades in at the top and out at the bottom of the fall.
  grain.brightness *=
    smoothstep(-1.25, -1.05, -1.25 + fall * 2.55) * smoothstep(1.3, 1.1, -1.25 + fall * 2.55);
}

export const sieves: Formation = (index, _share, seed, progress, grain) => {
  if (index % RIM_EVERY === 0) {
    drawSieve(seed, progress, grain);
    return;
  }
  drawRecord(seed, progress, grain);
};
