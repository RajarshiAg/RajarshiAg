import type { Grain } from '../../interfaces/grain.interface';
import type { Formation } from '../../types/formation';
import { clamp, gauss, hash, mix, project, smoothstep } from '../math.film';

// A hundred records, split by how each one is created. One slab of a hundred
// blocks, ten to a row, parts into seven rows that stream on, two that pass under
// a scanning light, and one that waits at a gate and is let through one by one.

const PITCH = 0.138;
const ROW = 0.172;
const HALF = 0.053;
const TALL = 0.062;
const TILT = 0.95;
const GATE_X = 0.42;
/** The row that each of the three rails runs in front of. */
const RAIL_ROWS = [6, 8, 9];

function placeOnSlab(grain: Grain, x: number, y: number, z: number, yaw: number): void {
  // part of the turn's sideways slide is taken back, so the near lane stays in frame
  project(grain, (x + 0.05 - z * yaw * 0.75) * 0.94, y * 0.94, z * 0.94, TILT, yaw);
  grain.y -= 0.03;
}

/** How far back a row stands once the slab has parted by `apart`. */
function laneZ(row: number, apart: number): number {
  return (4.5 - row) * ROW + (row < 7 ? apart : row < 9 ? 0 : -apart);
}

/** The two gantries over the scanned rows, and the gate on the waiting row. */
function placeFrame(
  marker: number,
  total: number,
  unit: number,
  progress: number,
  scan: number,
  open: number,
  apart: number,
  yaw: number,
  grain: Grain,
): void {
  const slot = Math.floor(marker / 10);
  const kind = marker % 10;
  const perKind = total / 100;
  const shown = smoothstep(0.24, 0.36, progress);

  const along = (slot * 4 + (kind % 4)) / (perKind * 4 - 1);
  const gantry = kind < 7;
  const mid = gantry ? 0 : laneZ(9, apart);
  const reach = gantry ? ROW / 2 + 0.105 : 0.105;
  const high = gantry ? 0.17 : 0.13;
  const centreZ = gantry ? (laneZ(7, apart) + laneZ(8, apart)) / 2 : mid;
  // 0..1 is the near post, 1..2 the far post, 2..3 the bar or arm
  const part = (gantry ? along : (slot * 3 + kind - 7) / (perKind * 3 - 1)) * 3;
  const side = (marker % 2) * unit * 0.7;

  grain.brightness = (gantry ? 1.2 : 1.05) * shown;
  if (part < 1) {
    placeOnSlab(grain, (gantry ? scan : GATE_X) + side, -high * part, centreZ - reach, yaw);
  } else if (part < 2) {
    placeOnSlab(grain, (gantry ? scan : GATE_X) + side, -high * (part - 1), centreZ + reach, yaw);
  } else if (gantry) {
    placeOnSlab(grain, scan + side, -high, centreZ + (part * 2 - 5) * reach, yaw);
  } else {
    // the arm swings up from the far post each time one is let through
    const angle = open * 1.35;
    const out = (part - 2) * reach * 2;
    placeOnSlab(
      grain,
      GATE_X + side,
      -0.1 - Math.sin(angle) * out,
      centreZ + reach - Math.cos(angle) * out,
      yaw,
    );
  }
  grain.size = 0.72;
}

/** A rail in front of each lane. */
function placeRail(
  marker: number,
  total: number,
  progress: number,
  apart: number,
  yaw: number,
  grain: Grain,
): void {
  const slot = Math.floor(marker / 10);
  const kind = marker % 10;
  const perKind = total / 100;
  const shown = smoothstep(0.24, 0.36, progress);

  grain.brightness = 0.42 * shown;
  placeOnSlab(
    grain,
    -1.02 + (slot / perKind) * 2.04,
    0,
    laneZ(RAIL_ROWS[kind], apart) - 0.092,
    yaw,
  );
  grain.size = 0.6;
}

/** 0..1 as the gate lets one waiting block through, the front column first. */
function passedGate(column: number, passed: number): number {
  const place = 9 - column;
  return clamp(passed - place);
}

/** Where a block stands along its row. `passed` counts the blocks let through the gate. */
function blockX(row: number, column: number, progress: number, passed: number): number {
  let x = (column - 4.5) * PITCH - 0.27;
  if (row < 7) {
    // the front of the column leaves first, so gaps run back through it
    const from = 0.24 + (9 - column) * 0.032 + hash(row, 4) * 0.05;
    x += 0.56 * smoothstep(from, from + 0.3, progress);
  } else if (row < 9) {
    x += 0.52 * smoothstep(0.26, 0.8, progress);
  } else {
    const through = passedGate(column, passed);
    x += -0.04 * smoothstep(0.2, 0.34, progress) + passed * PITCH + through * 0.1;
  }
  return x;
}

function blockTone(
  row: number,
  column: number,
  x: number,
  progress: number,
  scan: number,
  passed: number,
): number {
  if (row < 7) {
    return (
      0.6 +
      0.5 *
        Math.max(0, Math.sin(x * 4.2 - progress * 26 + row * 0.5)) ** 3 *
        smoothstep(0.2, 0.36, progress)
    );
  }
  if (row < 9) {
    const seen = smoothstep(-0.03, 0.03, x - scan);
    return mix(0.6, mix(0.5, 0.84, seen), smoothstep(0.2, 0.34, progress));
  }
  const through = passedGate(column, passed);
  return mix(0.6, mix(0.46, 0.96, through), smoothstep(0.2, 0.34, progress));
}

export const split: Formation = (index, share, _seed, progress, grain) => {
  const total = share > 0 ? index / share : 13500;
  const unit = total > 9000 ? 0.0191 : 0.0297; // one grain, in box units
  const apart = 0.31 * smoothstep(0.14, 0.32, progress);
  const yaw = 0.17 - 0.1 * progress;

  const scan = mix(1.02, -1.02, smoothstep(0.34, 0.76, progress)); // the light crosses the pair of rows once
  const go = clamp((progress - 0.42) / 0.36) * 3;
  const step = Math.min(2, Math.floor(go));
  const passed = step + smoothstep(0.2, 0.8, go - step);
  const open = Math.sin(smoothstep(0.05, 0.95, go - step) * Math.PI);

  // every tenth grain draws the fittings: rails, gantries and gate
  if (index % 10 === 0) {
    const marker = Math.floor(index / 10);
    if (marker % 10 < 3) placeRail(marker, total, progress, apart, yaw, grain);
    else placeFrame(marker, total, unit, progress, scan, open, apart, yaw, grain);
    return;
  }

  const record = index - Math.floor(index / 10) - 1;
  const block = record % 100;
  const column = block % 10;
  const row = Math.floor(block / 10);
  const perBlock = Math.floor((total * 0.9) / 100) - 1;
  const edge = Math.floor(Math.sqrt(perBlock / 2));
  const layers = Math.max(
    2,
    Math.min(Math.round(edge * 0.6), Math.floor((perBlock - edge * edge) / (2 * edge))),
  );
  const cell = Math.floor(record / 100) % (edge * edge + 2 * edge * layers);
  const z = laneZ(row, apart);
  const x = blockX(row, column, progress, passed);
  const tone = blockTone(row, column, x, progress, scan, passed);

  let localX: number;
  let localY: number;
  let localZ: number;
  let shade: number;
  if (cell < edge * edge) {
    // the top of the block, with a brighter rim
    const a = cell % edge;
    const b = Math.floor(cell / edge);
    localX = (a / (edge - 1)) * 2 - 1;
    localZ = (b / (edge - 1)) * 2 - 1;
    localY = -TALL;
    shade = a === 0 || b === 0 || a === edge - 1 || b === edge - 1 ? 1.08 : 0.84;
  } else {
    // the front wall and whichever side wall faces the camera
    const rest = cell - edge * edge;
    const wall = rest < edge * layers;
    const a = rest % edge;
    const height = (Math.floor(rest / edge) % layers) / layers;
    const across = (a / (edge - 1)) * 2 - 1;
    localX = wall ? across : 3.4 * Math.cos(TILT) * Math.sin(yaw) > x - z * yaw * 0.75 ? 1 : -1;
    localZ = wall ? -1 : across;
    localY = -TALL * height;
    shade = wall ? 0.48 : 0.34;
  }
  grain.brightness = tone * shade;
  const worldX = x + localX * HALF;
  if (row === 7 || row === 8) {
    grain.brightness += 0.6 * gauss(worldX, scan, 0.045) * smoothstep(0.24, 0.36, progress);
  }
  placeOnSlab(grain, worldX, localY, z + localZ * HALF, yaw);
  grain.size *= ((2 * HALF * 0.94) / (edge - 1) / unit) * 0.98;
};
