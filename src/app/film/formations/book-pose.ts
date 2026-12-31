// The shape of the book at one scroll position: the resting pages, the leaves in
// the air, and the nearest surface seen at every spot of the picture.
import type { Grain } from '../../interfaces';
import { TAU, clamp, fract, mix, project, smoothstep } from '../math.film';

/** Cells along each side of the nearest-surface map. */
export const BOOK_N = 120;
/** Half the width of the map, in picture units. */
export const BOOK_R = 1.4;
/** Height of a page from its foot to its head. */
export const BOOK_LONG = 1.34;
// Three leaves are in the air at a time.
export const LEAVES_IN_AIR = 3;

const BOOK_TILT = 0.86;
const BOOK_DROP = 0.27;
/** Surfaces 0 to 2 are leaves, 3 the resting pages, 4 the cut edge facing us. */
const CUT_EDGE_SURFACE = 4;
const SURFACE_COUNT = 5;

/** The nearest surface in each cell of the map, as a perspective scale. */
export const bookNear = new Float32Array(BOOK_N * BOOK_N);

/** The pose at the last scroll position asked for. */
export const bookNow = {
  progress: -1,
  yaw: 0,
  left: 0,
  right: 0,
  turned: [0, 0, 0],
  tipX: [0, 0, 0],
  tipHeight: [0, 0, 0],
};

/** The last point found on a leaf or page: across, height, and slope angle. */
export const bookAt = { x: 0, height: 0, angle: 0 };

// Height of the resting pages: a deep gutter, a swell beside it, a flat outer edge.
export const bookTop = (x: number): number => {
  const fromGutter = Math.min(1, Math.abs(x));
  const stack = x < 0 ? bookNow.left : bookNow.right;
  return (
    0.03 +
    stack * (1 - Math.exp(-fromGutter * 11)) +
    0.085 * Math.sin(Math.PI * Math.sqrt(fromGutter)) * (1 - fromGutter * 0.5)
  );
};

// Finds the point `along` a leaf that is `turned` of the way over and leaves it in
// bookAt. The free edge leads, then trails.
export const bookLeaf = (turned: number, along: number, across: number): void => {
  const phase = clamp(turned + (across - 0.5) * 0.13 * Math.sin(turned * Math.PI));
  const rootAngle = phase * Math.PI;
  const curl = 1.15 * Math.sin(phase * TAU) - 0.3 * Math.sin(rootAngle) + 0.0011;
  const fly = smoothstep(0, 0.16, phase) * smoothstep(1, 0.84, phase);
  const side = phase < 0.5 ? 1 : -1;
  const x = mix(
    side * along,
    (Math.sin(rootAngle + curl * along) - Math.sin(rootAngle)) / curl,
    fly,
  );
  const height = mix(
    bookTop(side * along),
    0.05 + (Math.cos(rootAngle) - Math.cos(rootAngle + curl * along)) / curl,
    fly,
  );
  bookAt.x = x;
  bookAt.height = Math.max(height, bookTop(x) + 0.004);
  bookAt.angle = mix(phase < 0.5 ? 0 : Math.PI, rootAngle + curl * along, fly);
};

export const bookPut = (grain: Grain, x: number, height: number, z: number): void => {
  project(grain, x * 0.88, -height * 0.94, z * 0.9, BOOK_TILT, bookNow.yaw);
  grain.y += BOOK_DROP;
};

// Writes one triangle of map points [column, row, nearness] into the map.
const drawTriangle = (a: number[], b: number[], c: number[]): void => {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
  if (Math.abs(area) < 1e-6) return;
  const lastColumn = Math.min(BOOK_N - 1, Math.max(a[0], b[0], c[0]));
  const lastRow = Math.min(BOOK_N - 1, Math.max(a[1], b[1], c[1]));
  for (let y = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]))); y <= lastRow; y++) {
    for (let x = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]))); x <= lastColumn; x++) {
      const towardB = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / area;
      const towardC = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / area;
      if (towardB < 0 || towardC < 0 || towardB + towardC > 1) continue;
      const near = a[2] + (b[2] - a[2]) * towardB + (c[2] - a[2]) * towardC;
      const cell = y * BOOK_N + x;
      if (near > bookNear[cell]) bookNear[cell] = near;
    }
  }
};

// Draws one surface into the map as a mesh of triangles.
const drawSurface = (surface: number, grain: Grain): void => {
  const isLeaf = surface < LEAVES_IN_AIR;
  const stepsAlong = isLeaf ? 14 : 28;
  const stepsAcross = isLeaf ? 4 : 1;
  const cellsPerUnit = BOOK_N / 2 / BOOK_R;
  const points: number[][] = [];
  for (let v = 0; v <= stepsAcross; v++) {
    for (let u = 0; u <= stepsAlong; u++) {
      if (isLeaf) {
        bookLeaf(bookNow.turned[surface], u / stepsAlong, v / stepsAcross);
        bookPut(grain, bookAt.x, bookAt.height, (0.5 - v / stepsAcross) * BOOK_LONG);
      } else {
        const x = (u / stepsAlong) * 2 - 1;
        const isCutEdge = surface === CUT_EDGE_SURFACE;
        bookPut(
          grain,
          x,
          bookTop(x) * (isCutEdge ? 1 - v : 1),
          (isCutEdge ? -0.5 : 0.5 - v) * BOOK_LONG,
        );
      }
      points.push([
        (grain.x + BOOK_R) * cellsPerUnit,
        (grain.y + BOOK_R) * cellsPerUnit,
        grain.size,
      ]);
    }
  }
  for (let v = 0; v < stepsAcross; v++) {
    for (let u = 0; u < stepsAlong; u++) {
      const i = v * (stepsAlong + 1) + u;
      drawTriangle(points[i], points[i + 1], points[i + stepsAlong + 1]);
      drawTriangle(points[i + 1], points[i + stepsAlong + 2], points[i + stepsAlong + 1]);
    }
  }
};

// Leaves pass in front of each other and of the book, so each scroll position
// first notes the nearest surface everywhere; grains behind it are left out.
export const bookPose = (progress: number): void => {
  if (bookNow.progress === progress) return;
  bookNow.progress = progress;
  bookNow.yaw = 0.3 - progress * 0.5;
  bookNow.left = mix(0.07, 0.2, progress);
  bookNow.right = mix(0.2, 0.07, progress);
  // A leaf that lands on the left is reused on the right with the same page on it,
  // so the turning never visibly restarts.
  for (let leaf = 0; leaf < LEAVES_IN_AIR; leaf++) {
    bookNow.turned[leaf] = smoothstep(
      0.02,
      0.98,
      fract(progress * 2.1 + 0.16 + leaf / LEAVES_IN_AIR),
    );
    bookLeaf(bookNow.turned[leaf], 1, 0.5);
    bookNow.tipX[leaf] = bookAt.x;
    bookNow.tipHeight[leaf] = bookAt.height;
  }
  bookNear.fill(0);
  const scratch: Grain = { x: 0, y: 0, size: 0, brightness: 0 };
  for (let surface = 0; surface < SURFACE_COUNT; surface++) drawSurface(surface, scratch);
};
