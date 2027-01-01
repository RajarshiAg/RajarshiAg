import type { Formation } from '../../types/formation';
import type { GrainSeed } from '../../interfaces/grain-seed.interface';
import type { Grain } from '../../interfaces/grain.interface';
import { TAU, clamp, gauss, mix, project, smoothstep } from '../math.film';

// The quick run-down. A figure climbs eight numbered steps, one for each project, and the
// camera goes up with it. At the top it turns round and waves, with the whole climb in view.

const STEPS = 8;
const RUN = 0.62;
const RISE = 0.3;
const BLOCK_HEIGHT = 0.46;
const DEPTH = 0.5;
const FRONT = RUN * BLOCK_HEIGHT;
const TREAD = RUN * DEPTH;
const SURFACE = FRONT + TREAD + DEPTH * BLOCK_HEIGHT;

const TILT = 0.34;
const YAW = -0.5;
const PICTURE_GRAIN = 0.0135;
const DEFAULT_TOTAL = 30000;
/** Of every ten grains, this many build steps. The rest are the figure. */
const STEP_GRAINS = 9;
/** Scatters neighbouring grain numbers over a block. */
const SCATTER = 7919;

/** The numerals 1 to 8, five dots across and seven down, one row a number. */
const NUMERALS = [
  [4, 12, 4, 4, 4, 4, 14],
  [14, 17, 1, 2, 4, 8, 31],
  [31, 2, 4, 2, 1, 17, 14],
  [2, 6, 10, 18, 31, 2, 2],
  [31, 16, 30, 1, 1, 17, 14],
  [6, 8, 16, 30, 17, 17, 14],
  [31, 1, 2, 4, 8, 8, 8],
  [14, 17, 17, 14, 17, 17, 14],
];
const DOT = 0.048;

/** How much larger than these measures the figure is drawn. */
const FIGURE = 1.2;
// The figure's measures, from the feet up.
const HIP = 0.215;
const SHOULDER = 0.365;
const HEAD = 0.465;
const HEAD_HALF = 0.062;
const THIGH = 0.105;
const SHIN = 0.11;
const UPPER_ARM = 0.085;
const FOREARM = 0.085;
const LIMB_HALF = 0.021;
const TORSO_HALF = 0.046;
const WALK = { leg: 0.7, knee: 1.1, arm: 0.6, elbow: 0.5 };

/** One stretch of the climb: the steps it covers and where the figure starts and ends. */
interface Stretch {
  readonly first: number;
  readonly last: number;
  readonly start: number;
  /** The last stretch pulls back until all eight steps are in view. */
  readonly finale?: boolean;
}

interface Camera {
  x: number;
  y: number;
  zoom: number;
}

/** The height of the ground under the figure, who steps up before the edge of each step. */
function groundAt(reached: number): number {
  const whole = Math.floor(reached);
  return -(whole + smoothstep(0.24, 0.52, reached - whole)) * RISE;
}

function isNumeral(step: number, across: number, down: number): boolean {
  const column = Math.floor(across / DOT + 2.5);
  const row = Math.floor(down / DOT + 3.5);
  if (column < 0 || column > 4 || row < 0 || row > 6) return false;
  return ((NUMERALS[step][row] >> (4 - column)) & 1) === 1;
}

/** Puts a point of the staircase on stage, as the camera sees it. */
function place(grain: Grain, camera: Camera, x: number, y: number, z: number): void {
  const { zoom } = camera;
  project(grain, (x - camera.x) * zoom, (y - camera.y) * zoom, z * zoom, TILT, YAW);
}

/** One grain on the front, the tread or the riser of a step. */
function stepGrain(
  grain: Grain,
  camera: Camera,
  step: number,
  cell: number,
  pitch: number,
  reached: number,
  named: number,
): void {
  const left = step * RUN;
  const top = -step * RISE;
  const columns = Math.round(RUN / pitch);
  const deep = Math.round(DEPTH / pitch);
  const high = Math.round(BLOCK_HEIGHT / pitch);
  const fronts = columns * high;
  const treads = columns * deep;
  const here = gauss(reached, step, 0.42);
  const climbed = smoothstep(step - 0.6, step, reached);
  const base = mix(0.16, 0.34, climbed) + here * 0.2;

  if (cell < fronts) {
    const u = (cell % columns) + 0.5;
    const v = Math.floor(cell / columns) + 0.5;
    const edge = u < 1 || v < 1 || u > columns - 1 || v > high - 1;
    const ink = isNumeral(step, (u / columns - 0.5) * RUN, (v / high - 0.5) * BLOCK_HEIGHT);
    grain.brightness = ink ? mix(0.34, 1.05, named) : edge ? base + 0.24 : base;
    place(grain, camera, left + (u / columns) * RUN, top + (v / high) * BLOCK_HEIGHT, -DEPTH / 2);
  } else if (cell < fronts + treads) {
    const u = ((cell - fronts) % columns) + 0.5;
    const w = Math.floor((cell - fronts) / columns) + 0.5;
    const edge = u < 1 || w < 1 || u > columns - 1 || w > deep - 1;
    grain.brightness = base * 1.5 + here * 0.25 + (edge ? 0.24 : 0.08);
    place(grain, camera, left + (u / columns) * RUN, top, (w / deep - 0.5) * DEPTH);
  } else {
    // the riser ends at the tread below it
    const w = ((cell - fronts - treads) % deep) + 0.5;
    const v = Math.floor((cell - fronts - treads) / deep) + 0.5;
    const down = (v / high) * BLOCK_HEIGHT;
    grain.brightness = step && down > RISE ? 0 : base * 0.55;
    place(grain, camera, left, top + down, (w / deep - 0.5) * DEPTH);
  }
}

/** Where a grain of the figure lies: across from its middle and up from its feet. */
const spot = { x: 0, up: 0 };

function bones(seed: GrainSeed, x: number, up: number, lengths: number[], angles: number[]): void {
  const along = seed.a * (lengths[0] + lengths[1]);
  const first = Math.min(along, lengths[0]);
  const rest = along - first;
  const angle = rest ? angles[1] : angles[0];
  const aside = (seed.b * 2 - 1) * LIMB_HALF;
  spot.x = x + Math.sin(angles[0]) * first + Math.sin(angles[1]) * rest + Math.cos(angle) * aside;
  spot.up = up - Math.cos(angles[0]) * first - Math.cos(angles[1]) * rest + Math.sin(angle) * aside;
}

function figureGrain(
  grain: Grain,
  camera: Camera,
  seed: GrainSeed,
  reached: number,
  stride: number,
  wave: number,
  progress: number,
): void {
  const phase = reached * TAU;
  const still = 1 - stride;
  const side = seed.d < 0.5 ? -1 : 1;
  const at = side < 0 ? phase + Math.PI : phase;
  grain.brightness = side < 0 ? 0.72 + still * 0.28 : 1.05;

  if (seed.c < 0.24) {
    spot.x = (seed.a * 2 - 1) * HEAD_HALF + 0.014 * stride;
    spot.up = HEAD + (seed.b * 2 - 1) * HEAD_HALF;
    grain.brightness = 1.15;
  } else if (seed.c < 0.46) {
    spot.up = mix(HIP - 0.01, SHOULDER + 0.018, seed.a);
    spot.x = (seed.b * 2 - 1) * TORSO_HALF + (spot.up - HIP) * 0.09 * stride;
    grain.brightness = 0.94;
  } else if (seed.c < 0.76) {
    const thigh = Math.sin(at) * WALK.leg * stride + side * 0.16 * still;
    const knee = Math.max(0, Math.cos(at)) * WALK.knee * stride;
    bones(seed, side * 0.024 * still, HIP, [THIGH, SHIN], [thigh, thigh - knee]);
  } else {
    const swing = -Math.sin(at) * WALK.arm * stride + side * 0.38 * still;
    const raised = side > 0 ? wave : 0;
    const upper = mix(swing, 2.1, raised);
    const fore = mix(swing + WALK.elbow * stride, 2.8 + Math.sin(progress * 70) * 0.4, raised);
    bones(seed, side * 0.05 * still, SHOULDER, [UPPER_ARM, FOREARM], [upper, fore]);
  }
  const x = (reached + 0.5) * RUN + spot.x * FIGURE;
  place(grain, camera, x, groundAt(reached) - spot.up * FIGURE, 0);
  grain.size *= 1.05;
}

const figure: Grain = { x: 0, y: 0, size: 1, brightness: 0 };

/** The steps are darker right behind the figure, so that it stands out. */
function besideFigure(grain: Grain, camera: Camera, reached: number): number {
  place(figure, camera, (reached + 0.5) * RUN, groundAt(reached) - 0.25 * FIGURE, 0);
  const across = (grain.x - figure.x) / (0.14 * FIGURE * camera.zoom);
  const down = (grain.y - figure.y) / (0.28 * FIGURE * camera.zoom);
  return mix(0.15, 1, smoothstep(0.55, 1.1, Math.hypot(across, down)));
}

/** The climb over some of the steps, as one picture. */
export function climb({ first, last, start, finale = false }: Stretch): Formation {
  const from = finale ? 0 : first;
  const shown = last - from + 1;
  const camera: Camera = { x: 0, y: 0, zoom: 1 };

  return (index, share, seed, progress, grain) => {
    const total = share ? index / share : DEFAULT_TOTAL;
    const back = finale ? smoothstep(0.2, 0.62, progress) : 0;
    const walked = clamp((progress - 0.08) / (finale ? 0.5 : 0.76));
    const reached = mix(start, last, walked);
    const middle = (first + last) / 2;
    const focus = mix(middle + (finale ? 0 : (walked - 0.5) * 0.3), (STEPS - 1) / 2, back);
    camera.zoom = mix(1, 0.45, back);
    camera.x = (focus + 0.5) * RUN - back * 0.26;
    camera.y = -focus * RISE - 0.06;

    const slot = index % 10;
    if (slot >= STEP_GRAINS) {
      const stride = smoothstep(0, 0.05, walked) * smoothstep(1, 0.95, walked);
      const wave = finale ? smoothstep(0.62, 0.7, progress) : 0;
      figureGrain(grain, camera, seed, reached, stride, wave, progress);
      return;
    }
    const perStep = (total * STEP_GRAINS) / 10 / shown;
    const pitch = Math.sqrt(SURFACE / perStep) * 1.08;
    const order = Math.floor(index / 10) * STEP_GRAINS + slot;
    const step = from + (order % shown);
    const cells =
      Math.round(RUN / pitch) * (Math.round(BLOCK_HEIGHT / pitch) + Math.round(DEPTH / pitch)) +
      Math.round(DEPTH / pitch) * Math.round(BLOCK_HEIGHT / pitch);
    const named = step >= first ? 1 : back;
    const cell = (Math.floor(order / shown) * SCATTER) % cells;
    stepGrain(grain, camera, step, cell, pitch, reached, named);
    grain.size *= (camera.zoom * pitch) / PICTURE_GRAIN;
    // the steps already climbed come out of the dark as the camera pulls back
    grain.brightness *= named * besideFigure(grain, camera, reached);
  };
}
