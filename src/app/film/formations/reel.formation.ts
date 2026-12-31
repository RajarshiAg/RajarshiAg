// Title card. Eight frames on a turning reel, with the title inside it.

import type { Formation } from '../../types/formation';
import { TAU, clamp, smoothstep } from '../math.film';
import { reelFrame } from './reel-frame';

const FRAME_COUNT = 8;
const DEFAULT_GRAINS_PER_FRAME = 1600;
const FRAME_ASPECT = 1.3;
const REEL_RADIUS_X = 1.62;
const REEL_DEPTH = 1.5;
const FRAME_HEIGHT = 0.8;
const CAMERA_DISTANCE = 3.6;

export const reel: Formation = (index, share, seed, progress, grain) => {
  const frame = index % FRAME_COUNT;
  const slot = Math.floor(index / FRAME_COUNT);
  const perFrame = share ? index / share / FRAME_COUNT : DEFAULT_GRAINS_PER_FRAME;
  const columns = Math.round(Math.sqrt(perFrame * FRAME_ASPECT));
  const rows = Math.floor(perFrame / columns);
  const u = (slot % columns) / (columns - 1) - 0.5;
  const v = (Math.floor(slot / columns) % rows) / (rows - 1) - 0.5;
  const angle = (frame / FRAME_COUNT) * TAU + progress * 2.6 + u * 0.62;
  const edge = Math.abs(u) > 0.47 || Math.abs(v) > 0.46;
  // Bright only while the frames are whole, so loose grains never outshine the title.
  const whole = 0.55 + 0.45 * smoothstep(0.12, 0.34, progress) * smoothstep(0.84, 0.64, progress);
  grain.brightness = (edge ? 0.8 : 0.14 + reelFrame(frame, u, v, progress) * 0.62) * whole;
  // The far side is lifted further, which leaves the title a clear gap.
  const depth = -Math.cos(angle) * REEL_DEPTH;
  const lift = depth * 0.42 + Math.max(0, depth) ** 2 * 0.1;
  const perspective = CAMERA_DISTANCE / (CAMERA_DISTANCE + depth);
  grain.x = Math.sin(angle) * REEL_RADIUS_X * perspective;
  grain.y = (v * FRAME_HEIGHT - lift) * perspective;
  grain.size = clamp(perspective, 0.8, 1.5);
  grain.brightness *= clamp(0.95 - depth * 0.3, 0.55, 1.3);
};
