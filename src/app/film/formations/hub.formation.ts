import type { Formation } from '../../types/formation';
import type { GrainSeed } from '../../interfaces/grain-seed.interface';
import type { Grain } from '../../interfaces/grain.interface';
import { TAU, fract, mix, project, smoothstep } from '../math.film';

const TILT = 0.9;
/** Half the side of the central cube. */
const CORE_HALF = 0.25;
const COPY_HALF = 0.145;
/** How far from the centre a copy lands. */
const REACH = 0.9;
/** Grains along one edge of a cube face. */
const CORE_CELLS = 25;
const COPY_CELLS = 15;
/** Grains on the three visible faces of a cube. */
const CORE_GRAINS = CORE_CELLS * CORE_CELLS * 3;
const COPY_GRAINS = COPY_CELLS * COPY_CELLS * 3;
/** Scatters consecutive grain numbers across a cube. */
const SCATTER = 397;
const CAMERA_DISTANCE = 3.4;
const FLOOR_Y = 0.145;
const LOOP_RADIUS = 0.228;

/** A cube seen from above: every grain sits on one of the three visible faces. */
function cube(
  grain: Grain,
  progress: number,
  spin: number,
  centreX: number,
  centreY: number,
  centreZ: number,
  half: number,
  cells: number,
  slot: number,
  glow: number,
): void {
  const face = slot % 3;
  const onFace = Math.floor(slot / 3);
  const column = onFace % cells;
  const row = Math.floor(onFace / cells);
  const u = (column / (cells - 1)) * 2 - 1;
  const v = (row / (cells - 1)) * 2 - 1;
  const cosSpin = Math.cos(spin);
  const sinSpin = Math.sin(spin);
  const third = Math.floor(cells / 3);
  const isEdge = column === 0 || row === 0 || column === cells - 1 || row === cells - 1;
  const tile = Math.min(2, Math.floor(column / third)) + Math.min(2, Math.floor(row / third)) * 3;

  // face 0 is the top
  let localX = u;
  let localY = -1;
  let localZ = v;
  let shade = 1;
  if (face) {
    // faces 1 and 2 are whichever of the two sides are turned towards the camera
    const normalX = face === 1 ? cosSpin : -sinSpin;
    const normalZ = face === 1 ? sinSpin : cosSpin;
    const sign =
      normalX * centreX + normalZ * (centreZ + CAMERA_DISTANCE * Math.cos(TILT)) < 0 ? 1 : -1;
    localX = face === 1 ? sign : u;
    localZ = face === 1 ? u : sign;
    localY = v;
    shade = 0.56 - normalX * sign * 0.2;
  }

  grain.brightness =
    shade *
      (isEdge
        ? 1.05
        : column % third === 0 || row % third === 0
          ? 0.2
          : 0.62 + 0.26 * Math.sin(tile * 1.9 + face - progress * 12)) +
    glow;
  project(
    grain,
    centreX + (localX * cosSpin - localZ * sinSpin) * half,
    centreY + localY * half,
    centreZ + (localX * sinSpin + localZ * cosSpin) * half,
    TILT,
    0,
  );
  // grains grow with the cube, so a face never opens up
  grain.size *= half / (cells - 1) / 0.0104;
}

/** The loop a landed copy runs in, with a bright head going round at its own pace. */
function loopGrain(
  seed: GrainSeed,
  copy: number,
  landed: number,
  x: number,
  z: number,
  progress: number,
  grain: Grain,
): void {
  const angle = seed.a * TAU;
  const run = fract(seed.a - (copy % 2 ? -1 : 1) * progress * (2.2 + copy * 0.45));
  const radius = LOOP_RADIUS + (seed.b < 0.5 ? 0 : 0.018);
  grain.brightness = 0.3 + landed * (0.2 + 0.7 * smoothstep(0.62, 1, copy % 2 ? 1 - run : run));
  project(grain, x + Math.cos(angle) * radius, FLOOR_Y, z + Math.sin(angle) * radius, TILT, 0);
  grain.size *= 0.8;
}

/** The line from the central repo to a copy, drawn as the copy travels out. */
function linkGrain(
  seed: GrainSeed,
  copy: number,
  landed: number,
  x: number,
  z: number,
  progress: number,
  grain: Grain,
): void {
  const along = mix(0.3, 0.72, seed.a);
  grain.brightness =
    (0.26 + (fract(seed.a * 1.5 - progress * 6 + copy * 0.3) < 0.25 ? 0.8 : 0)) *
    smoothstep(along - 0.1, along + 0.05, landed);
  project(grain, x * along, FLOOR_Y, z * along, TILT, 0);
  grain.size *= 0.8;
}

// 4. LangGraph platform. A central repo, and six copies cloned out of it one
// by one. Each lands in a loop of its own, which then runs at its own pace.
export const hub: Formation = (index, share, seed, progress, grain) => {
  const spin = 0.35 + progress * 2.1;
  const slot = index % 20;
  const round = Math.floor(index / 20);
  if (slot < 5) {
    const cell = ((round * 5 + slot) * SCATTER) % CORE_GRAINS;
    cube(grain, progress, spin, 0, 0, 0, CORE_HALF, CORE_CELLS, cell, 0);
    return;
  }
  const copy = round % 6;
  const landed = smoothstep(0.08 + copy * 0.1, 0.25 + copy * 0.1, progress);
  const arc = Math.sin(landed * Math.PI);
  // opposite sides fill in turn, so the ring stays balanced as it grows
  const bearing = ((copy % 2) * 3 + Math.floor(copy / 2)) * (TAU / 6) + spin;
  const x = Math.cos(bearing) * REACH;
  const z = Math.sin(bearing) * REACH;
  if (slot < 14) {
    const cell = (Math.floor(round / 6) * 9 + slot - 5) * SCATTER;
    cube(
      grain,
      progress,
      spin,
      x * landed,
      -arc * 0.42,
      z * landed,
      mix(CORE_HALF, COPY_HALF, landed),
      COPY_CELLS,
      cell % COPY_GRAINS,
      arc * 0.3,
    );
  } else if (slot < 17) {
    loopGrain(seed, copy, landed, x, z, progress, grain);
  } else {
    linkGrain(seed, copy, landed, x, z, progress, grain);
  }
};
