import type { Grain } from '../../interfaces/grain.interface';
import type { Formation } from '../../types/formation';
import { clamp, fract, gauss, hash, mix, project, smoothstep } from '../math.film';

/** Where each of the five records passes through the sheets, as [u, v]. */
const SHEETS_LANE = [
  [0.92, 0.72],
  [0.32, 0.92],
  [0.72, 0.12],
  [0.52, 0.52],
  [0.92, 0.32],
];

/** A point of one sheet: u, v run 0..1 across it; level is its depth, -1 at the top. */
function place(
  grain: Grain,
  u: number,
  v: number,
  level: number,
  gap: number,
  cosTurn: number,
  sinTurn: number,
): void {
  const across = (u - 0.5) * 1.2;
  const along = (v - 0.5) * 1.2;
  project(
    grain,
    across * cosTurn - along * sinTurn,
    level * gap,
    -across * sinTurn - along * cosTurn,
    -0.47,
    0,
  );
  grain.x -= 0.12;
}

/** How far a record is through its trip, 0..1. */
function phaseOf(lane: number, progress: number): number {
  return fract(lane * 0.37 + 0.1 + progress * 2.4);
}

/** A record's level, -1 (top) to 1 (bottom). Even lanes rise, odd lanes go back down. */
function heightAt(lane: number, phase: number): number {
  return (smoothstep(0.1, 0.42, phase) + smoothstep(0.55, 0.87, phase) - 1) * (lane % 2 ? 1 : -1);
}

function shownAt(phase: number): number {
  return smoothstep(0, 0.08, phase) * smoothstep(1, 0.92, phase);
}

/** How strongly a passing record lights the point (u, v) of a layer. */
function hitAt(layer: number, u: number, v: number, progress: number): number {
  let hit = 0;
  for (let lane = 0; lane < 5; lane++) {
    const laneU = SHEETS_LANE[lane][0];
    const laneV = SHEETS_LANE[lane][1];
    const phase = phaseOf(lane, progress);
    // The service lights one block, the other two layers light a row.
    const here =
      layer === 1
        ? Math.floor(u * 5) === Math.floor(laneU * 5) && Math.floor(v * 5) === Math.floor(laneV * 5)
        : Math.abs(v - laneV) < 0.035;
    if (here) {
      const near = 1 - clamp(Math.abs(heightAt(lane, phase) - (layer - 1)) / 0.3);
      hit = Math.max(hit, near * shownAt(phase));
    }
  }
  return hit;
}

/** The top sheet: the workspace, with a side column and lines that get written. */
function interfaceBrightness(u: number, v: number, progress: number, hit: number): number {
  let brightness = 0.12;
  const row = Math.floor(v * 10);
  const rowWidth = 0.4 + hash(row, 7) * 0.55;
  const written = smoothstep(row / 15, row / 15 + 0.12, progress * 1.35 - 0.15);
  if (u < 0.2) brightness = fract(v * 10) < 0.5 && u > 0.06 ? 0.45 : 0.12;
  else if (u > 0.26 && fract(v * 10) < 0.5 && u - 0.26 < rowWidth * 0.7 * written)
    brightness = 0.72;
  if (u > 0.2) brightness = Math.max(brightness, hit * 1.15);
  return brightness;
}

/** The middle sheet: the service, five by five blocks. */
function serviceBrightness(u: number, v: number, hit: number): number {
  if (fract(u * 5) > 0.18 && fract(v * 5) > 0.18)
    return mix(0.24 + 0.12 * hash(Math.floor(u * 5), Math.floor(v * 5)), 1.1, hit);
  return 0.12;
}

/** The bottom sheet: the database, tables of cells. */
function databaseBrightness(u: number, v: number, hit: number): number {
  let brightness = 0.12;
  const row = Math.floor(v * 9);
  if (fract(v * 9) < 0.6)
    brightness = fract(u * 5) < 0.82 ? 0.3 + 0.24 * hash(row, Math.floor(u * 5)) : 0.1;
  return Math.max(brightness, hit * 1.1);
}

// 2. Auctions CMS. Interface, service and database, designed as one thing.
// Records rise from the tables to the workspace, edits go back down, and each
// layer lights up where one passes through it.
export const sheets: Formation = (index, share, seed, progress, grain) => {
  const gap = 0.2 + 0.52 * smoothstep(0.1, 0.42, progress);
  const angle = 0.56 + progress * 0.55;
  const cosTurn = Math.cos(angle);
  const sinTurn = Math.sin(angle);
  const slot = index % 10;

  // One grain in ten draws the records and the rails they travel on.
  if (slot === 9) {
    const lane = Math.floor(index / 10) % 5;
    const laneU = SHEETS_LANE[lane][0];
    const laneV = SHEETS_LANE[lane][1];
    const phase = phaseOf(lane, progress);
    const at = heightAt(lane, phase);
    if (seed.c < 0.4) {
      const y = seed.a * 2 - 1;
      grain.brightness =
        (0.42 + 0.3 * smoothstep(0.6, 0.78, progress) + 0.6 * gauss(y, at, 0.16)) *
        smoothstep(0.2, 0.42, progress);
      place(grain, laneU, laneV, y, gap, cosTurn, sinTurn);
      grain.size = 0.8;
    } else {
      grain.brightness = 1.25 * shownAt(phase);
      // A record: a short key, a gap, then its value.
      const along = seed.a < 0.25 ? seed.a * 0.88 : 0.34 + (seed.a - 0.25) * 0.88;
      place(
        grain,
        laneU + (along - 0.5) * 0.26,
        laneV + (Math.floor(seed.b * 5) / 4 - 0.5) * 0.075,
        at,
        gap,
        cosTurn,
        sinTurn,
      );
    }
    return;
  }

  // The grid follows the grain count, so a phone gets whole sheets too.
  const side = Math.floor(Math.sqrt((share > 0 ? index / share : 13500) * 0.3));
  const layer = slot % 3;
  const cell = Math.floor(index / 10) * 3 + Math.floor(slot / 3);
  const u = (cell % side) / (side - 1);
  const v = (Math.floor(cell / side) % side) / (side - 1);
  const hit = hitAt(layer, u, v, progress);
  const brightness =
    layer === 0
      ? interfaceBrightness(u, v, progress, hit)
      : layer === 1
        ? serviceBrightness(u, v, hit)
        : databaseBrightness(u, v, hit);

  const rim = 1.01 / (side - 1);
  grain.brightness = u < rim || u > 1 - rim || v < rim || v > 1 - rim ? 0.9 : brightness;
  place(grain, u, v, layer - 1, gap, cosTurn, sinTurn);
};
