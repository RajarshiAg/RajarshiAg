import { clamp } from '../math.film';

// 15. The workflow. A pencil draws the plan line by line, then is laid down,
// and the building climbs out of those lines by itself, block by block.
/** Height of one course of blocks. */
export const DRIVE_COURSE_HEIGHT = 0.1;
/** How much scroll one block spends flying into place. */
export const DRIVE_FLIGHT = 0.05;
/** Where the sheet lies. Height is measured up from here. */
export const DRIVE_GROUND = 0.5;

const CAMERA_DISTANCE = 3.4;
const CAMERA_TILT = 0.56;
/** A pen travelling without ink counts for this share of its distance. */
const PEN_UP_COST = 0.35;
const QUARTER_TURN = 1.57;
const DOOR_WIDTH = 0.11;
const DOOR_STEPS = 6;

/** A point on the sheet: across (x) and into the picture (z). */
type SheetPoint = readonly [x: number, z: number];

interface PenSegment {
  from: SheetPoint;
  to: SheetPoint;
  /** False where the pencil only travels to its next stroke. */
  ink: boolean;
  length: number;
  /** How far the pencil has gone when this segment starts, and how far it takes. */
  at: number;
  cost: number;
}

/** One block-built part of the house: its footprint, courses and build time in scroll. */
interface Volume {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  courses: number;
  buildStart: number;
  buildEnd: number;
}

/** One visible side of a volume, with the stretch of the building's grains it gets. */
export interface VolumeFace {
  volume: number;
  /** 0 the front, 1 the right wall, 2 the roof. */
  side: number;
  width: number;
  height: number;
  from: number;
  to: number;
}

export const DRIVE_VOLUMES: readonly Volume[] = [
  { x0: -0.12, x1: 0.2, z0: -0.06, z1: 0.26, courses: 13, buildStart: 0.5, buildEnd: 0.77 },
  { x0: -0.6, x1: -0.12, z0: -0.06, z1: 0.3, courses: 7, buildStart: 0.48, buildEnd: 0.69 },
  { x0: 0.2, x1: 0.6, z0: -0.34, z1: 0.3, courses: 4, buildStart: 0.47, buildEnd: 0.63 },
  { x0: -0.6, x1: -0.02, z0: -0.34, z1: -0.06, courses: 2, buildStart: 0.45, buildEnd: 0.56 },
];

function outlineOf({ x0, x1, z0, z1 }: Volume): SheetPoint[] {
  return [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
    [x0, z0],
  ];
}

/** The arc a door swings through; `direction` is 1 or -1. */
function doorAt(x: number, z: number, direction: number): SheetPoint[] {
  return Array.from({ length: DOOR_STEPS + 1 }, (_, i): SheetPoint => {
    const angle = (i / DOOR_STEPS) * QUARTER_TURN;
    return [x + direction * Math.sin(angle) * DOOR_WIDTH, z - Math.cos(angle) * DOOR_WIDTH];
  });
}

/** The pencil's strokes in order: the four outlines, two doors, then the dimensions. */
const STROKES: SheetPoint[][] = [
  ...DRIVE_VOLUMES.map(outlineOf),
  doorAt(-0.02, -0.34, 1),
  doorAt(0.2, -0.34, -1),
  [
    [-0.6, -0.5],
    [0.6, -0.5],
  ],
  [
    [0.74, -0.34],
    [0.74, 0.3],
  ],
  ...[-0.6, -0.02, 0.2, 0.6].map((x): SheetPoint[] => [
    [x, -0.535],
    [x, -0.465],
  ]),
  ...[-0.34, 0.3].map((z): SheetPoint[] => [
    [0.7, z],
    [0.78, z],
  ]),
];

function penPath() {
  const segments: PenSegment[] = [];
  let at = 0;
  const add = (from: SheetPoint, to: SheetPoint, ink: boolean): void => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const cost = length * (ink ? 1 : PEN_UP_COST);
    segments.push({ from, to, ink, length, at, cost });
    at += cost;
  };
  STROKES.forEach((stroke, i) => {
    if (i) {
      const previous = STROKES[i - 1];
      add(previous[previous.length - 1], stroke[0], false);
    }
    for (let j = 1; j < stroke.length; j++) add(stroke[j - 1], stroke[j], true);
  });
  const inked = segments.filter((segment) => segment.ink);
  return {
    segments,
    inked,
    /** What the whole drawing takes the pencil, and the length of its lines alone. */
    total: at,
    inkedLength: inked.reduce((sum, segment) => sum + segment.length, 0),
  };
}

export const DRIVE_PEN = penPath();

/** How far the pencil has gone when it starts each volume's outline of four lines. */
export const DRIVE_OUTLINE_AT = DRIVE_VOLUMES.map((_, i) => DRIVE_PEN.inked[i * 4].at);

/** Front, right and top of each volume, each given grains by its area. */
function volumeFaces(): VolumeFace[] {
  const sides = DRIVE_VOLUMES.flatMap(({ x0, x1, z0, z1, courses }, volume) => [
    { volume, side: 0, width: x1 - x0, height: courses * DRIVE_COURSE_HEIGHT },
    { volume, side: 1, width: z1 - z0, height: courses * DRIVE_COURSE_HEIGHT },
    { volume, side: 2, width: x1 - x0, height: z1 - z0 },
  ]);
  const area = sides.reduce((sum, { width, height }) => sum + width * height, 0);
  let at = 0;
  return sides.map((face) => {
    const from = at;
    at += (face.width * face.height) / area;
    return { ...face, from, to: at };
  });
}

export const DRIVE_FACES = volumeFaces();

/** The camera, and how high each volume stands. */
export const driveView = {
  progress: -1,
  tilt: CAMERA_TILT,
  yaw: 0,
  eyeX: 0,
  eyeY: 0,
  eyeZ: 0,
  risen: [0, 0, 0, 0],
};

/** Sets `driveView`. It depends on scroll alone, so it is worked out once per position. */
export function driveAt(progress: number): void {
  const view = driveView;
  if (view.progress === progress) return;
  view.progress = progress;
  view.yaw = 0.5 + progress * 0.55;
  view.eyeX = CAMERA_DISTANCE * Math.cos(view.tilt) * Math.sin(view.yaw);
  view.eyeY = -CAMERA_DISTANCE * Math.sin(view.tilt);
  view.eyeZ = -CAMERA_DISTANCE * Math.cos(view.tilt) * Math.cos(view.yaw);
  view.risen = DRIVE_VOLUMES.map(
    ({ courses, buildStart, buildEnd }) =>
      courses *
      clamp((progress - buildStart - DRIVE_FLIGHT) / (buildEnd - buildStart - DRIVE_FLIGHT)) *
      DRIVE_COURSE_HEIGHT,
  );
}
