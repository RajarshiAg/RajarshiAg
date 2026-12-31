import type { Grain, GrainSeed } from '../../interfaces';
import type { Formation } from '../../types/formation';
import { clamp, fract, gauss, hash, mix, project, smoothstep } from '../math.film';
import {
  DRIVE_COURSE_HEIGHT,
  DRIVE_FACES,
  DRIVE_FLIGHT,
  DRIVE_GROUND,
  DRIVE_OUTLINE_AT,
  DRIVE_PEN,
  DRIVE_VOLUMES,
  driveAt,
  driveView,
} from './drive-plan';
import type { VolumeFace } from './drive-plan';

/** Grain count assumed when a grain's share is zero. */
const FULL_GRAIN_COUNT = 13500;
/** Every run of this many grains holds one for the pencil, five for the sheet,
 *  four for the pencil lines and thirty for the building. */
const KINDS = 40;
const SHEET_KINDS_END = 6;
const LINE_KINDS_END = 10;
const WALL_KINDS = KINDS - LINE_KINDS_END;

const NO_VOLUME = -1;
const TOP_SIDE = 2;
const OWN_WALL_SWELL = 1.16;
/** How far inside a volume a line of sight must pass to count as blocked. */
const SIGHT_MARGIN = 0.006;
const SHEET_HALF_WIDTH = 0.86;
const SHEET_HALF_DEPTH = 0.68;
const PENCIL_LENGTH = 0.7;
const PENCIL_FACETS = [0.62, 0.95, 1.15, 0.78, 0.55];
const PENCIL_SIDES = PENCIL_FACETS.length;
/** Where along the pencil its sharpened tip ends, and its band and rubber begin. */
const PENCIL_TIP_END = 0.09;
const PENCIL_BAND = 0.58;
const PENCIL_RUBBER = 0.62;
const BRICK_LENGTH = 0.13;

function penSegmentAt(pen: number) {
  for (const segment of DRIVE_PEN.segments) {
    if (pen <= segment.at + segment.cost) return segment;
  }
  return DRIVE_PEN.segments[DRIVE_PEN.segments.length - 1];
}

function faceAt(at: number): VolumeFace {
  for (const face of DRIVE_FACES) {
    if (at < face.to) return face;
  }
  return DRIVE_FACES[DRIVE_FACES.length - 1];
}

/** Whether a finished volume, other than the grain's own, stands between a point and the eye. */
function isBlocked(x: number, y: number, z: number, own: number): boolean {
  const { eyeX, eyeY, eyeZ, risen } = driveView;
  const toEyeX = eyeX - x;
  const toEyeY = eyeY - y;
  const toEyeZ = eyeZ - z;
  for (let i = 0; i < DRIVE_VOLUMES.length; i++) {
    const height = risen[i];
    if (i === own || height < 0.02) continue;
    const volume = DRIVE_VOLUMES[i];
    // Where the line of sight crosses the planes of the volume's four walls and its roof.
    const left = (volume.x0 + SIGHT_MARGIN - x) / toEyeX;
    const right = (volume.x1 - SIGHT_MARGIN - x) / toEyeX;
    const front = (volume.z0 + SIGHT_MARGIN - z) / toEyeZ;
    const back = (volume.z1 - SIGHT_MARGIN - z) / toEyeZ;
    const roof = (DRIVE_GROUND - height + SIGHT_MARGIN - y) / toEyeY;
    const enters = Math.max(Math.min(left, right), Math.min(front, back), 0);
    const leaves = Math.min(Math.max(left, right), Math.max(front, back), roof);
    if (leaves > enters) return true;
  }
  return false;
}

/** Height is measured up from the sheet. Whatever stands behind a finished wall is dropped. */
function place(grain: Grain, x: number, height: number, z: number, own: number): void {
  const y = DRIVE_GROUND - height;
  project(grain, x, y, z, driveView.tilt, driveView.yaw);
  if (own >= 0) grain.size *= OWN_WALL_SWELL;
  if (isBlocked(x, y, z, own)) grain.size = grain.brightness = 0;
}

function pencilBrightness(along: number, facet: number): number {
  if (along < PENCIL_TIP_END) return 1.25;
  if (along > PENCIL_RUBBER) return 1.1;
  return along > PENCIL_BAND ? 0.3 : PENCIL_FACETS[facet];
}

/** The pencil. It follows the line, then lies along the edge of the sheet. */
function drawPencil(
  grain: Grain,
  group: number,
  total: number,
  pen: number,
  progress: number,
): void {
  const { tilt, yaw } = driveView;
  const { from, to, ink, at, cost } = penSegmentAt(pen);
  const drawn = clamp((pen - at) / cost);
  const laidDown = smoothstep(0.44, 0.52, progress);
  const lift = ink ? 0 : Math.sin(drawn * Math.PI) * 0.05;
  const tipX = mix(mix(from[0], to[0], drawn), -0.74, laidDown);
  const tipZ = mix(mix(from[1], to[1], drawn), -0.61, laidDown);
  const tipHeight = mix(lift, 0.025, laidDown) + Math.sin(laidDown * Math.PI) * 0.25;

  const lean = mix(0.85, 0, laidDown);
  const directionX = Math.cos(lean) * mix(Math.cos(yaw), 1, laidDown);
  const directionZ = Math.cos(lean) * Math.sin(yaw) * (1 - laidDown);
  const facet = group % PENCIL_SIDES;
  const rings = Math.max(20, Math.floor(total / KINDS / PENCIL_SIDES));
  const ring = Math.floor(group / PENCIL_SIDES) % rings;
  const along = (ring / (rings - 1)) * PENCIL_LENGTH;
  const offset = (facet / (PENCIL_SIDES - 1) - 0.5) * 0.05 * clamp(along / PENCIL_TIP_END, 0.1);
  grain.brightness = pencilBrightness(along, facet);
  place(
    grain,
    tipX + directionX * along,
    tipHeight + Math.sin(lean) * along,
    tipZ + directionZ * along,
    NO_VOLUME,
  );

  // Width is laid out on screen, across the shaft, so a point further up gives its direction.
  const { x, y, size, brightness } = grain;
  const further = along + 0.1;
  project(
    grain,
    tipX + directionX * further,
    DRIVE_GROUND - tipHeight - Math.sin(lean) * further,
    tipZ + directionZ * further,
    tilt,
    yaw,
  );
  const shaftX = grain.x - x;
  const shaftY = grain.y - y;
  const shaftLength = Math.hypot(shaftX, shaftY) || 1;
  grain.x = x - (shaftY / shaftLength) * offset;
  grain.y = y + (shaftX / shaftLength) * offset;
  grain.size = size;
  grain.brightness = brightness;
}

/** The edge of the sheet. */
function drawSheetEdge(grain: Grain, seed: GrainSeed): void {
  const along = seed.a * (SHEET_HALF_WIDTH + SHEET_HALF_DEPTH) * 2;
  const side = seed.b < 0.5 ? -1 : 1;
  grain.brightness = 0.72;
  if (along < SHEET_HALF_WIDTH * 2) {
    place(grain, along - SHEET_HALF_WIDTH, 0, side * SHEET_HALF_DEPTH, NO_VOLUME);
  } else {
    const z = along - SHEET_HALF_WIDTH * 2 - SHEET_HALF_DEPTH;
    place(grain, side * SHEET_HALF_WIDTH, 0, z, NO_VOLUME);
  }
}

/** The faint ruled grid: nine lines into the picture and seven across it. */
function drawSheetGrid(grain: Grain, seed: GrainSeed): void {
  const along = seed.a * (9 * SHEET_HALF_DEPTH + 7 * SHEET_HALF_WIDTH);
  grain.brightness = 0.25;
  if (along < 9 * SHEET_HALF_DEPTH) {
    const x = (Math.floor(seed.b * 9) - 4) * 0.172;
    place(grain, x, 0, (seed.c * 2 - 1) * SHEET_HALF_DEPTH, NO_VOLUME);
  } else {
    const z = (Math.floor(seed.b * 7) - 3) * 0.17;
    place(grain, (seed.c * 2 - 1) * SHEET_HALF_WIDTH, 0, z, NO_VOLUME);
  }
}

/** Pencil lines, each grain at a fixed place along the strokes. */
function drawStrokes(grain: Grain, seed: GrainSeed, pen: number): void {
  const { inked, inkedLength } = DRIVE_PEN;
  let along = seed.a * inkedLength;
  let line = 0;
  while (line < inked.length - 1 && along > inked[line].length) along -= inked[line++].length;
  const { from, to, length, at } = inked[line];
  const share = along / length;
  const sincePen = pen - at - along;
  const wobble = (seed.b - 0.5) * 0.012;
  grain.brightness = sincePen > 0 ? 0.92 + 0.3 * Math.exp(-sincePen * 3) : 0;
  place(
    grain,
    mix(from[0], to[0], share) + wobble,
    0,
    mix(from[1], to[1], share) + wobble,
    NO_VOLUME,
  );
}

/** The top of a volume: hatching on the plan at first, a roof once the walls rise. */
function drawRoof(grain: Grain, face: VolumeFace, u: number, v: number, pen: number): void {
  const { x0, z0 } = DRIVE_VOLUMES[face.volume];
  const { width, height } = face;
  const x = x0 + u * width;
  const z = z0 + v * height;
  const standing = driveView.risen[face.volume];
  const toEdge = Math.min(u * width, (1 - u) * width, v * height, (1 - v) * height);
  const hatched = smoothstep(
    0,
    0.2,
    pen - DRIVE_OUTLINE_AT[face.volume] - (width + height) * 2 * (0.4 + v * 0.6),
  );
  grain.brightness = mix(
    (fract((x + z) * 11) < 0.4 ? 0.46 : 0.1) * hatched,
    toEdge < 0.024 ? 1.12 : 0.82,
    smoothstep(0, 0.05, standing),
  );
  place(grain, x, standing, z, face.volume);
}

/** A front or right wall, whose blocks fly in course by course. */
function drawWall(
  grain: Grain,
  seed: GrainSeed,
  face: VolumeFace,
  u: number,
  v: number,
  columns: number,
  rows: number,
  pen: number,
  progress: number,
): void {
  const { x0, x1, z0, courses, buildStart, buildEnd } = DRIVE_VOLUMES[face.volume];
  const { side, width } = face;
  const bricks = Math.round(width / BRICK_LENGTH);
  const course = Math.min(courses - 1, Math.floor(v * courses));
  // Every other course is shifted by half a brick.
  const alongBricks = u * bricks + (course % 2) * 0.5;
  const brick = Math.floor(alongBricks);
  const turnInCourse = (side + u * 0.999) / 2;
  const courseTime = (buildEnd - buildStart - DRIVE_FLIGHT) / courses;
  const leaves = buildStart + (course + Math.floor(turnInCourse * 6) / 6) * courseTime;
  const built = smoothstep(0, 1, (progress - leaves) / DRIVE_FLIGHT);
  const flying = Math.sin(built * Math.PI);

  // Until its turn a block lies flat in its own pencil line.
  const height =
    (course + flying * 0.9) * DRIVE_COURSE_HEIGHT * built +
    (v * courses - course) * DRIVE_COURSE_HEIGHT * smoothstep(0, 0.4, built);
  const x = side ? x1 + flying * 0.16 : x0 + u * width;
  const z = side ? z0 + u * width : z0 - flying * 0.16;

  const isSeam =
    fract(alongBricks) * (width / bricks) < width / columns || fract(v * courses) * rows < courses;
  const sweep =
    gauss(height, -0.2 + fract((progress - 0.52) * 3.2) * 1.9, 0.09) *
    smoothstep(0.52, 0.56, progress);
  const wall = isSeam
    ? 0.16
    : (side ? 0.44 : 0.68) +
      (hash(brick + side * 9, course + face.volume * 17) - 0.5) * 0.2 +
      sweep * 0.4;
  // Only the grains that hold still under fast scrolling show there, so the line stays a line.
  const isInked =
    Math.abs(seed.b - 0.3) < 0.14 &&
    pen - DRIVE_OUTLINE_AT[face.volume] - (side ? x1 - x0 : 0) - u * width > 0;
  grain.brightness = mix(
    mix(isInked ? 0.92 : 0, 1.2, smoothstep(0, 0.2, built)),
    wall,
    smoothstep(0.75, 1, built),
  );
  place(grain, x, height, z, face.volume);
}

/** Lays the building's grains out as an even grid on every visible face. */
function drawVolume(
  grain: Grain,
  seed: GrainSeed,
  wallGrain: number,
  wallGrains: number,
  pen: number,
  progress: number,
): void {
  const face = faceAt((wallGrain + 0.5) / wallGrains);
  const onFace = Math.floor(wallGrain - face.from * wallGrains);
  const faceGrains = (face.to - face.from) * wallGrains;
  const columns = Math.max(2, Math.round(Math.sqrt((faceGrains * face.width) / face.height)));
  const rows = Math.max(2, Math.floor(faceGrains / columns));
  const u = ((onFace % columns) + 0.5) / columns;
  const v = ((Math.floor(onFace / columns) % rows) + 0.5) / rows;
  if (face.side === TOP_SIDE) drawRoof(grain, face, u, v, pen);
  else drawWall(grain, seed, face, u, v, columns, rows, pen, progress);
}

export const drive: Formation = (index, share, seed, progress, grain) => {
  const total = share > 0 ? index / share : FULL_GRAIN_COUNT;
  driveAt(progress);
  const pen = clamp((progress - 0.1) / 0.34) * DRIVE_PEN.total;
  const kind = index % KINDS;
  const group = Math.floor(index / KINDS);
  if (kind === 0) drawPencil(grain, group, total, pen, progress);
  else if (kind < SHEET_KINDS_END) {
    if (seed.d < 0.34) drawSheetEdge(grain, seed);
    else drawSheetGrid(grain, seed);
  } else if (kind < LINE_KINDS_END) drawStrokes(grain, seed, pen);
  else {
    const wallGrain = group * WALL_KINDS + kind - LINE_KINDS_END;
    drawVolume(grain, seed, wallGrain, Math.floor(total / KINDS) * WALL_KINDS, pen, progress);
  }
};
