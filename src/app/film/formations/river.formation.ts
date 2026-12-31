import type { Formation } from '../../types/formation';
import { clamp, fract, hash, mix, smoothstep } from '../math.film';

const LANES = 9;
const PER_LANE = 24;
const NECK = 0.12;

/** Half-height of the river at x: wide upstream, a thin channel past the neck. */
function spread(x: number, progress: number): number {
  return 0.05 + (0.8 + 0.2 * progress) * (x < NECK ? smoothstep(0, 0.85, NECK - x) : 0);
}

function sway(x: number, lane: number, progress: number): number {
  return Math.sin(x * 2.6 + lane * 0.7 + progress * 5) * 0.07;
}

// 1. The value stream, and the place where it chokes. Items pour in along nine
// lanes faster than triage lets them out, so the queue backs up lane by lane
// while they leave one at a time.
export const river: Formation = (index, share, seed, progress, grain) => {
  if (index % 5 < 2) {
    // The current between the lanes, squeezed to two thin rails past the neck.
    const lane = Math.floor(index / 5) % (LANES + 1);
    const x = -1.7 + fract(seed.a + progress * 1.3) * 3.5;
    const width = spread(x, progress);
    grain.x = x;
    grain.y =
      mix(
        ((lane * 2) / LANES - 1 + sway(x, lane - 0.5, progress)) * width,
        lane % 2 ? 0.11 : -0.11,
        smoothstep(NECK, NECK + 0.18, x),
      ) +
      (seed.b - 0.5) * 0.02;
    grain.size = 0.7;
    grain.brightness =
      (0.2 + seed.d * 0.22) *
      smoothstep(-1.3, -0.95, x) *
      (seed.c < 0.3 ? 1 : smoothstep(NECK + 0.15, NECK, x));
    return;
  }

  // The other three grains in five are gathered into the queued items.
  const itemGrain = Math.floor(index / 5) * 3 + (index % 5) - 2;
  const item = itemGrain % (LANES * PER_LANE);
  const dot = Math.floor(itemGrain / (LANES * PER_LANE));
  const lane = item % LANES;
  const place = Math.floor(item / LANES);

  // Places left in the queue.
  const wait = place + ((lane * 4) % LANES) / LANES - progress * 4.2;
  const queued = NECK - (Math.floor(wait) + smoothstep(0, 0.6, fract(wait))) * 0.135;
  const arriving = -1.75 + (3 + progress * 13 - place - hash(item, 3) * 0.5) * 0.4;
  const x = wait < 0 ? NECK - wait * LANES * 0.24 : Math.min(queued, arriving);
  const width = spread(x, progress);
  const out = smoothstep(NECK, NECK + 0.2, x);
  const held = smoothstep(0.06, -0.06, queued - arriving);

  // An item is a block of six by four grains, growing a little once it is out.
  const size = 1 + out * 0.3;
  const offsetX = ((dot % 6) / 5 - 0.5) * 0.1 * size;
  const offsetY = ((Math.floor(dot / 6) % 4) / 3 - 0.5) * 0.062 * size;
  const tilt =
    ((spread(x + 0.03, progress) - spread(x - 0.03, progress)) / 0.06) * ((lane - 4) / 4.5);

  grain.x = x + offsetX;
  grain.y =
    ((lane - 4) / 4.5 + sway(x, lane, progress)) * width * (1 - out) +
    offsetX * clamp(tilt, -1.2, 1.2) +
    offsetY;
  grain.size = 1.08 * size;
  const press = smoothstep(-0.95, 0.05, x) * held;
  grain.brightness = mix(
    (0.42 + hash(item, 5) * 0.2 + press * 0.62) * smoothstep(-1.3, -1, x),
    1.1,
    out,
  );
};
