// 9. The impact opens. The reel comes round once more, then its eight frames
// fold, land one by one and close into a single deep frame around the title.

import type { Formation } from '../../types/formation';
import { TAU, clamp, fract, mix, project, smoothstep } from '../math.film';
import { reelFrame } from './reel-frame';

const FRAME_COUNT = 8;
const DEFAULT_GRAIN_TOTAL = 13500;
const PHONE_GRAIN_LIMIT = 7000;
const FRAME_ASPECT = 1.6;
const REEL_RADIUS_X = 1.62;
const REEL_DEPTH = 1.5;
const FRAME_HEIGHT = 0.8;
const CAMERA_DISTANCE = 3.6;
const FACE_TILT_Z = -0.12;

/** Where a grain stands on the final frame's outline. Reused for every grain. */
const outline = { x: 0, y: 0 };

/** Walks `distance` along a rectangle of half size (halfWidth, halfHeight),
 *  starting at the top left corner, and writes the point into `outline`. */
function walkOutline(distance: number, halfWidth: number, halfHeight: number): void {
  let rest = distance;
  if (rest < 2 * halfWidth) {
    outline.x = rest / halfWidth - 1;
    outline.y = 1;
  } else if ((rest -= 2 * halfWidth) < 2 * halfHeight) {
    outline.x = 1;
    outline.y = 1 - rest / halfHeight;
  } else if ((rest -= 2 * halfHeight) < 2 * halfWidth) {
    outline.x = 1 - rest / halfWidth;
    outline.y = -1;
  } else {
    rest -= 2 * halfWidth;
    outline.x = -1;
    outline.y = rest / halfHeight - 1;
  }
}

// The reel's turn depends on scroll alone, so it is worked out once per position.
let turnedAt = -1;
let turn = 0;

function reelTurn(progress: number): number {
  if (progress !== turnedAt) {
    turnedAt = progress;
    turn = 5.2 - 3.4 * (1 - progress) ** 2.4;
  }
  return turn;
}

/** Light runs once round the face, with a bright lip on both edges. */
function faceBrightness(across: number, spin: number, u: number, progress: number): number {
  const behind = fract(progress * 1.7 - (spin + u * 0.785) / TAU);
  const chase = Math.exp(-behind * 5) * smoothstep(0, 0.05, behind);
  return across < 0.12 || across > 0.88 ? 1.12 : 0.62 + chase * 0.45;
}

/** Light travels up the wall from the back. */
function wallBrightness(depthShare: number, sideShade: number, progress: number): number {
  const wave = Math.max(0, Math.sin((depthShare * 2.2 + progress * 5) * TAU)) ** 3;
  return (depthShare > 0.95 ? 0.9 : 0.34 + wave * 0.5) * sideShade;
}

export const resolve: Formation = (index, share, seed, progress, grain) => {
  const total = share ? index / share : DEFAULT_GRAIN_TOTAL;
  const phone = total < PHONE_GRAIN_LIMIT;
  const frame = index % FRAME_COUNT;
  const slot = Math.floor(index / FRAME_COUNT);
  const perFrame = total / FRAME_COUNT;
  const columns = Math.round(Math.sqrt(perFrame * FRAME_ASPECT));
  const rows = Math.floor(perFrame / columns);
  const u = (slot % columns) / (columns - 1) - 0.5;
  const v = (Math.floor(slot / columns) % rows) / (rows - 1) - 0.5;
  const landed = smoothstep(0.25 + frame * 0.026, 0.41 + frame * 0.026, progress);
  const spin = reelTurn(progress) + (frame / FRAME_COUNT) * TAU;

  // On the reel, as in the first title card.
  const angle = spin + u * 0.62;
  const depth = -Math.cos(angle) * REEL_DEPTH;
  const perspective = CAMERA_DISTANCE / (CAMERA_DISTANCE + depth);
  const lift = depth * 0.42 + Math.max(0, depth) ** 2 * 0.1;
  const reelX = Math.sin(angle) * REEL_RADIUS_X * perspective;
  const reelY = (v * FRAME_HEIGHT - lift) * perspective;
  const rim = Math.abs(u) > 0.47 || Math.abs(v) > 0.46;
  // The sketch is gone once its frame has landed.
  const sketch = rim || landed === 1 ? 0 : reelFrame(frame, u, v, progress);
  const reelBrightness =
    (rim ? 0.8 : 0.14 + sketch * 0.62) *
    clamp(0.95 - depth * 0.3, 0.55, 1.3) *
    (0.55 + 0.45 * smoothstep(0.1, 0.28, progress));
  if (landed <= 0) {
    grain.x = reelX;
    grain.y = reelY;
    grain.size = clamp(perspective, 0.8, 1.5);
    grain.brightness = reelBrightness;
    return;
  }

  // In the frame. The panel creases: one part is the face, the rest the wall behind it.
  const height = v + 0.5;
  const crease = phone ? 0.3 : 0.34;
  const face = height <= crease;
  const faceShare = height / crease;
  const wallShare = (height - crease) / (1 - crease);
  const faceWidth = phone ? 0.1 : 0.2;
  const wallDepth = phone ? 0.2 : 0.75;
  const inset = face ? faceShare * faceWidth : faceWidth;
  const halfWidth = phone ? 0.89 : 1.46;
  const halfHeight = phone ? 1.22 : 0.86;
  const loop = (halfWidth + halfHeight) * 4;
  const distance =
    fract((spin + u * (TAU / FRAME_COUNT) * (columns / (columns - 1))) / TAU + halfWidth / loop) *
    loop;
  walkOutline(distance, halfWidth, halfHeight);
  const sweep = smoothstep(0.32, 0.86, progress);
  const sideShade = Math.abs(outline.x) === 1 ? 0.8 : 1;
  grain.brightness = face
    ? faceBrightness(faceShare, spin, u, progress)
    : wallBrightness(wallShare, sideShade, progress);
  project(
    grain,
    outline.x * (halfWidth - inset),
    outline.y * (halfHeight - inset),
    face ? FACE_TILT_Z : FACE_TILT_Z + wallShare * wallDepth,
    mix(0.16, -0.12, sweep),
    mix(-0.3, 0.26, sweep) * (phone ? 0.45 : 1),
  );

  // At the end the frame comes past the viewer, so its grains leave around the title.
  const landing = Math.sin(landed * Math.PI);
  const pass = smoothstep(0.6, 1, progress);
  const grow = 1 + landing * 0.06 + pass * (phone ? 0.5 : 0.75);
  grain.x = mix(reelX, grain.x, landed) * grow;
  grain.y = mix(reelY, grain.y, landed) * grow;
  grain.size = mix(clamp(perspective, 0.8, 1.5), grain.size * 1.22, landed);
  grain.brightness =
    (mix(reelBrightness, grain.brightness, landed) + landing * 0.2) * (1 - pass * 0.5);
};
