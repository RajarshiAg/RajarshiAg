import type { Grain, GrainSeed } from '../../interfaces';
import type { Formation } from '../../types/formation';
import { TAU, clamp, fract, gauss, mix, project, smoothstep } from '../math.film';

// Analyst time per item, before and after. The 31 is ten slices deep. Nine
// pour off the back, the point drops in, and the one slice left reads 3.1.
const SLICE_THICKNESS = 0.12;
const DOT_HALF = 0.13;
const DOT_X = 0.235;
const FLOOR_Y = 0.93;
const DIGITS_PART = 0.125;

const TILT = 0.2;
/** How far the camera stands from the block when deciding which walls it can see. */
const CAMERA_DISTANCE = 3.4;
const DEFAULT_TOTAL = 13500;
/** Every group of this many grains is shared out as face, rim, point and slices. */
const GROUP = 20;
const FACE_PER_GROUP = 6;
const RIM_PER_GROUP = 2;
const SLICE_PER_GROUP = 11;
const SLICES = 9;
const POOL_RINGS = 11;

interface MinutesCells {
  /** The side of one grid cell. */
  pitch: number;
  /** [x, y, digit, is on the rim] */
  face: number[][];
  /** [x, y, digit, outward x, outward y] */
  rim: number[][];
  /** The rim cells whose walls the viewer can see. */
  seen: number[][];
}

// Whether a point lies inside the 3 (digit = 0) or the 1 (digit = 1), before they part.
const minutesInk = (digit: number, x: number, y: number): boolean => {
  if (digit) {
    const u = x - 0.735;
    if (y < -0.88 || y > 0.82 || u > 0.14) return false;
    return (
      u > -0.14 || (u > -0.43 && y > -0.88 - (u + 0.14) * 0.75 && y < -0.56 - (u + 0.14) * 0.75)
    );
  }
  const u = x + 0.37;
  const upper = y + 0.42;
  const lower = y - 0.3;
  if (Math.abs(Math.hypot(u, upper) - 0.33) < 0.13 && (u > -0.1 || upper < -0.08)) return true;
  return Math.abs(Math.hypot(u, lower) - 0.39) < 0.13 && (u > -0.1 || lower > 0.08);
};

/** Resizing gives a new grain count each time, so old numerals are let go. */
const MEMO_LIMIT = 4;
const minutesMemo = new Map<number, MinutesCells>();

// The numerals as whole grid cells, at the pitch this screen's grain count can fill.
const minutesCells = (total: number): MinutesCells => {
  const kept = minutesMemo.get(total);
  if (kept) return kept;
  const pitch = 2.5 / Math.sqrt(total);
  const face: number[][] = [];
  const rim: number[][] = [];
  for (let digit = 0; digit < 2; digit++)
    for (let y = -0.88 + pitch / 2; y < 0.83; y += pitch)
      for (let x = digit ? 0.31 : -0.89; x < (digit ? 0.88 : 0.16); x += pitch) {
        if (!minutesInk(digit, x, y)) continue;
        const nx = +!minutesInk(digit, x + pitch, y) - +!minutesInk(digit, x - pitch, y);
        const ny = +!minutesInk(digit, x, y + pitch) - +!minutesInk(digit, x, y - pitch);
        face.push([x, y, digit, nx || ny ? 1 : 0]);
        if (nx || ny) rim.push([x, y, digit, nx, ny]);
      }
  const cells = { pitch, face, rim, seen: rim.filter((c) => c[3] > 0 || c[4] < 0) };
  if (minutesMemo.size >= MEMO_LIMIT) minutesMemo.clear();
  minutesMemo.set(total, cells);
  return cells;
};

// The camera, held here because it depends on scroll alone.
let cameraX = 0;
let cameraY = 0;
let cameraZ = 0;
let cameraYaw = NaN;

const aimCamera = (yaw: number): void => {
  if (yaw === cameraYaw) return;
  cameraYaw = yaw;
  const level = CAMERA_DISTANCE * Math.cos(TILT);
  cameraX = level * Math.sin(yaw);
  cameraY = -CAMERA_DISTANCE * Math.sin(TILT);
  cameraZ = -level * Math.cos(yaw);
};

/** Whether a wall with outward direction (nx, ny) is turned towards the camera. */
const facing = (x: number, y: number, z: number, nx: number, ny: number, middle: number): boolean =>
  (cameraX - x) * nx + (cameraY - y) * ny > 0 && z + middle >= 0;

/** The light that passes across the numerals. */
const shine = (x: number, y: number, sweep: number): number => gauss(x + y * 0.35, sweep, 0.2);

const placeFace = (
  cell: number[],
  apart: number,
  middle: number,
  yaw: number,
  sweep: number,
  grain: Grain,
): void => {
  const x = cell[0] + (cell[2] ? apart : -apart);
  grain.brightness = (cell[3] ? 1 : 0.7) + shine(x, cell[1], sweep) * 0.42;
  project(grain, x, cell[1], -middle, TILT, yaw);
};

const placeRim = (
  index: number,
  rim: number[][],
  apart: number,
  middle: number,
  yaw: number,
  sweep: number,
  grain: Grain,
): void => {
  const cell = rim[index % rim.length];
  const x = cell[0] + (cell[2] ? apart : -apart);
  const z = ((Math.floor(index / rim.length) % 3) + 1) * (SLICE_THICKNESS / 3.6) - middle;
  aimCamera(yaw);
  grain.brightness = facing(x, cell[1], z, cell[3], cell[4], middle)
    ? 0.46 + shine(x, cell[1], sweep) * 0.4
    : 0;
  project(grain, x, cell[1], z, TILT, yaw);
  if (!grain.brightness) grain.size = 0;
};

// The point falls between the digits, lands, and gives one small bounce.
const placeDot = (
  index: number,
  pitch: number,
  progress: number,
  middle: number,
  yaw: number,
  sweep: number,
  grain: Grain,
): void => {
  const fall = clamp((progress - 0.44) / 0.07);
  const bounce = clamp((progress - 0.51) / 0.05);
  const centreY = 0.82 - DOT_HALF - 1.75 * (1 - fall * fall) - 0.09 * 4 * bounce * (1 - bounce);
  const across = Math.round((DOT_HALF * 2) / pitch);
  const side = Math.floor(index / (across * across));
  const cell = index % (across * across);
  const a = (((cell % across) + 0.5) / across) * 2 - 1;
  const b = ((Math.floor(cell / across) + 0.5) / across) * 2 - 1;
  const edge = Math.max(Math.abs(a), Math.abs(b)) > 1 - 1.5 / across;
  const nx = side === 1 ? (yaw > 0 ? 1 : -1) : 0;
  const x = DOT_X + (nx || a) * DOT_HALF;
  const y = centreY + (nx ? b : side ? -1 : b) * DOT_HALF;
  const z = side ? ((nx ? a : b) * 0.5 + 0.5) * SLICE_THICKNESS : 0;
  grain.brightness =
    (side ? 0.5 : edge ? 1.1 : 0.92) +
    shine(x, y, sweep) * 0.35 +
    0.3 * gauss(progress, 0.52, 0.03);
  grain.brightness *= smoothstep(0, 0.35, fall);
  project(grain, x, y, z - middle, TILT, yaw);
};

/** Whether a digit's face stands between a grain and the viewer, part way along. */
const behind = (
  way: number,
  x: number,
  y: number,
  apart: number,
  progress: number,
  pitch: number,
): boolean => {
  const sightX = x + (cameraX - x) * way;
  const sightY = y + (cameraY - y) * way;
  return (
    way > 0 &&
    (minutesInk(0, sightX + apart, sightY) ||
      minutesInk(1, sightX - apart, sightY) ||
      (progress > 0.5 &&
        Math.abs(sightX - DOT_X) < DOT_HALF + pitch &&
        Math.abs(sightY - 0.82 + DOT_HALF) < DOT_HALF + pitch))
  );
};

// The nine slices behind. Only the walls the viewer can see are built.
const placeSlice = (
  index: number,
  total: number,
  cells: MinutesCells,
  seed: GrainSeed,
  apart: number,
  progress: number,
  middle: number,
  yaw: number,
  sweep: number,
  grain: Grain,
): void => {
  const { pitch, seen } = cells;
  const slice = index % SLICES;
  const n = Math.floor(index / SLICES);
  const layers = Math.round(clamp((total * 0.55) / SLICES / seen.length, 1, 3));
  const cell = seen[n % seen.length];
  const layer = Math.floor(n / seen.length) % layers;
  const start = 0.24 + (8 - slice) * 0.017 + (0.82 - cell[1]) * 0.035 + seed.a * 0.02;
  const e = clamp((progress - start) / 0.11);
  const wallZ = (slice + 1 + (layer + 0.4) / (layers + 0.5)) * SLICE_THICKNESS - middle;

  // Half of what falls settles as a dark pool of rings under the numerals.
  const radius = Math.sqrt(seed.b);
  const ring = Math.ceil(radius * POOL_RINGS) / POOL_RINGS;
  const angle = seed.c * TAU;
  const fall = e * e;
  const spread = smoothstep(0.7, 1, fall);
  const x = mix(cell[0], Math.cos(angle) * ring * 1.02 + 0.03, spread);
  const y = mix(cell[1], FLOOR_Y, fall);
  const z = mix(wallZ, Math.sin(angle) * ring * 0.9, spread);

  aimCamera(yaw);
  const toFace = (-middle - z) / (cameraZ - z);
  if (e >= 1) {
    const wave = (progress - 0.51) * 3.4;
    const hit = Math.hypot(x - DOT_X, z);
    const lit =
      progress > 0.51
        ? gauss(fract(hit * 0.62 - wave * 0.62 + 0.5), 0.5, 0.13) * smoothstep(0.51, 0.54, progress)
        : 0;
    grain.brightness =
      seed.d < 0.5 && !behind(toFace, x, y, apart, progress, pitch)
        ? (0.2 + lit * 0.5) * (1.1 - ring * 0.35)
        : 0;
    project(grain, x, y - lit * 0.02, z, TILT, yaw);
    grain.size *= grain.brightness ? 0.8 : 0;
    return;
  }

  let hidden = e < 0.5 && z + middle < 0;
  if (e < 0.02) hidden = !facing(cell[0], cell[1], wallZ, cell[3], cell[4], middle);
  for (let step = 1; step < 9 && !hidden; step++)
    hidden = behind((step / 8) * toFace, x, y, apart, progress, pitch);
  const lead = layer === 0 ? 0.92 : layer === 1 ? 0.55 : 0.36;
  grain.brightness = hidden
    ? 0
    : mix(
        lead * (cell[4] < 0 ? 1.1 : 0.85) + shine(cell[0] + wallZ * 0.4, cell[1], sweep) * 0.35,
        seed.d < 0.5 ? 0.3 : 0,
        spread,
      );
  project(grain, x, y, z, TILT, yaw);
  if (hidden) grain.size = 0;
};

export const minutes: Formation = (index, share, seed, progress, grain) => {
  const cells = minutesCells(share ? Math.round(index / share) : DEFAULT_TOTAL);
  const { pitch, face, rim } = cells;
  const slot = index % GROUP;
  const group = Math.floor(index / GROUP);
  const apart = DIGITS_PART * smoothstep(0.44, 0.49, progress);
  const thinned = smoothstep(0.26, 0.5, progress);
  const yaw = mix(0.56, 0.3, thinned) - 0.72 * smoothstep(0.48, 0.98, progress);
  const middle = 0.4 * (1 - thinned); // the block turns about its own depth as it thins
  const sweep = -1.7 + fract(progress * 1.7 + 0.2) * 3.4;

  if (slot < FACE_PER_GROUP) {
    const cell = face[(group * FACE_PER_GROUP + slot) % face.length];
    placeFace(cell, apart, middle, yaw, sweep, grain);
  } else if (slot < FACE_PER_GROUP + RIM_PER_GROUP) {
    const i = group * RIM_PER_GROUP + slot - FACE_PER_GROUP;
    placeRim(i, rim, apart, middle, yaw, sweep, grain);
  } else if (slot === FACE_PER_GROUP + RIM_PER_GROUP) {
    placeDot(group, pitch, progress, middle, yaw, sweep, grain);
  } else {
    const i = group * SLICE_PER_GROUP + slot - (GROUP - SLICE_PER_GROUP);
    const total = share ? index / share : DEFAULT_TOTAL;
    placeSlice(i, total, cells, seed, apart, progress, middle, yaw, sweep, grain);
  }
};
