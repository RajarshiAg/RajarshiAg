// Financial extraction. One pipeline, then others ask for it.
import type { Grain } from '../../interfaces/grain.interface';
import type { GrainSeed } from '../../interfaces/grain-seed.interface';
import type { Formation } from '../../types/formation';
import { fract, hash, mix, smoothstep } from '../math.film';

const BRANCH_COUNT = 5;
/** Which slot, top to bottom, each branch ends in. */
const BRANCH_SLOTS = [2, 1, 3, 0, 4];
const BRANCH_GAP = 0.46;
const TRUNK_START = -1.7;
const FULL_TIP = 0.84;
const BLOCK_X = 0.98;
const BLOCK_SIDE = 0.32;
const BLOCK_CELLS = 13;

/** Time since the last pulse passed the point `at` on a branch, 0..1. */
function beat(at: number, branch: number, progress: number): number {
  return fract(progress * 4.6 - (at + 1.7) * 0.8 - branch * 0.13 * smoothstep(-0.5, 0.6, at));
}

/** Settles a grain into the block of cells at the end of its branch. */
function fillBlock(
  branch: number,
  end: number,
  from: number,
  seed: GrainSeed,
  progress: number,
  grain: Grain,
): void {
  const column = Math.floor(fract(seed.a * 7.3) * BLOCK_CELLS);
  const row = Math.floor(seed.b * BLOCK_CELLS);
  const isEdge = column % 12 === 0 || row % 12 === 0;
  const isText = row % 3 === 0 && column > 1 && column < 5 + hash(branch, row) * 7;
  const wave = beat(FULL_TIP, branch, progress) * 2.4 - column / 12;
  const lit = wave > 0 ? Math.exp(-wave * 2.2) : 0;
  // The first block is there from the start.
  const landed = branch
    ? smoothstep(from + 0.09 + seed.d * 0.05, from + 0.14 + seed.d * 0.05, progress)
    : 1;
  grain.x = mix(grain.x, BLOCK_X + (column / 12 - 0.5) * BLOCK_SIDE, landed);
  grain.y = mix(grain.y, end + (row / 12 - 0.5) * BLOCK_SIDE, landed);
  grain.size = mix(grain.size, 1, landed);
  grain.brightness = mix(
    grain.brightness,
    isEdge ? 0.72 + lit * 0.4 : isText ? 0.55 + lit * 0.6 : 0.16 + lit * 0.3,
    landed,
  );
}

export const branches: Formation = (index, share, seed, progress, grain) => {
  const branch = index % BRANCH_COUNT;
  const end = (BRANCH_SLOTS[branch] - 2) * BRANCH_GAP;
  const from = 0.04 + branch * 0.13;
  // Each branch grows out of the shared trunk; its block fills once it lands.
  const tip = branch ? mix(-0.5, FULL_TIP, smoothstep(from, from + 0.12, progress)) : FULL_TIP;
  const x = TRUNK_START + fract(seed.a + progress * 1.1) * (tip + 1.7);
  const pulse = Math.exp(-beat(x, branch, progress) * 7);
  const trunk = smoothstep(-0.4, -1.3, x);
  grain.x = x;
  grain.y =
    end * smoothstep(-0.55, 0.6, x) +
    (seed.b - 0.5) * mix(0.07, 0.34, trunk) * (1 + pulse * 0.9) +
    Math.sin(x * 4 + progress * 7) * 0.05 * smoothstep(0, -1, x);
  grain.size = 0.95 + pulse * 0.2;
  grain.brightness = 0.36 + seed.d * 0.26 + pulse * 0.75;
  if (seed.c > 0.3) return;
  fillBlock(branch, end, from, seed, progress, grain);
};
