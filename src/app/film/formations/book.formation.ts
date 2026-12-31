// 13. About. An open book whose pages lift, curl over and settle as you scroll.
import type { Grain } from '../../interfaces';
import type { Formation } from '../../types/formation';
import { clamp, fract, mix, smoothstep } from '../math.film';
import {
  BOOK_LONG,
  BOOK_N,
  BOOK_R,
  LEAVES_IN_AIR,
  bookAt,
  bookLeaf,
  bookNear,
  bookNow,
  bookPose,
  bookPut,
  bookTop,
} from './book-pose';

/** Stands in for the grain count when a grain's share is zero. */
const DEFAULT_GRAINS = 13500;
/** Grains are dealt out in groups of this many: pages first, then edges, then covers. */
const GROUP = 50;
const PAGE_GRAINS = 45;
const EDGE_GRAINS = 2;
const COVER_GRAINS = 3;
/** Each page takes this many of a group. */
const GRAINS_PER_SLOT = 9;
/** Slots 0 to 2 are the leaves in the air, 3 and 4 the resting pages. */
const LEFT_PAGE_SLOT = 4;
const LINES_PER_PAGE = 14;
const PAPER = 0.67;
/** Where the reader's eye stands, for telling which face of a leaf we see. */
const EYE_DISTANCE = 3.6;
const EYE_TILT = 0.86;
const EYE_REACH = EYE_DISTANCE * Math.cos(EYE_TILT);
const EYE_HEIGHT = EYE_DISTANCE * Math.sin(EYE_TILT);

// What is printed at a spot: title, paragraphs, and the light reading along them.
const printedInk = (
  across: number,
  row: number,
  withinLine: number,
  isLeft: boolean,
  progress: number,
): number => {
  const line = row - 1;
  const x = (across - 0.1) / 0.8;
  if (line < 0 || line > 11 || x < 0 || x > 1 || withinLine >= 0.5) return PAPER;
  const end = line % 4 === 3 ? 0.55 : 1;
  const start = line % 4 === 0 ? 0.1 : 0;
  if (x < start || x > end) return PAPER;
  const behind = fract(progress * 1.9 + (isLeft ? 0 : 0.5)) * LINES_PER_PAGE - line - x;
  return mix(0.17, 1.5, behind > 0 ? Math.exp(-behind * 0.95) : Math.exp(behind * 30));
};

// The cut edges of all the pages below.
const placeCutEdge = (i: number, allGrains: number, grain: Grain): void => {
  const count = Math.floor(allGrains / 25);
  const rows = Math.max(3, Math.round(Math.sqrt(count) / 5));
  const columns = Math.floor(count / rows);
  const depth = (i % rows) / rows;
  const x = ((Math.floor(i / rows) % columns) / (columns - 1)) * 2 - 1;
  grain.brightness = (i % rows) % 2 ? 0.34 : 0.68;
  bookPut(grain, x, bookTop(x) * (depth + 0.5 / rows), -(BOOK_LONG / 2));
};

// A cover's rim is walked as a rectangle: foot, right side, head, left side.
const coverX = (along: number, halfWidth: number, halfHeight: number): number => {
  if (along < 2 * halfWidth) return along - halfWidth;
  if (along < 2 * halfWidth + 2 * halfHeight) return halfWidth;
  if (along < 4 * halfWidth + 2 * halfHeight) return 3 * halfWidth + 2 * halfHeight - along;
  return -halfWidth;
};

const coverZ = (along: number, halfWidth: number, halfHeight: number): number => {
  if (along < 2 * halfWidth) return -halfHeight;
  if (along < 2 * halfWidth + 2 * halfHeight) return along - 2 * halfWidth - halfHeight;
  if (along < 4 * halfWidth + 2 * halfHeight) return halfHeight;
  return 4 * halfWidth + 3 * halfHeight - along;
};

// The cover boards, a rim showing all round.
const placeCover = (i: number, allGrains: number, grain: Grain): void => {
  const count = Math.floor((allGrains * COVER_GRAINS) / GROUP);
  const lane = i % 2;
  const halfWidth = 1.05 + lane * 0.025;
  const halfHeight = BOOK_LONG / 2 + 0.05 + lane * 0.025;
  const way = (Math.floor(i / 2) / Math.floor(count / 2)) * 4 * (halfWidth + halfHeight);
  const along = way % (4 * (halfWidth + halfHeight));
  grain.brightness = 0.4 + lane * 0.12;
  bookPut(grain, coverX(along, halfWidth, halfHeight), 0, coverZ(along, halfWidth, halfHeight));
};

// Whether the leaf point in bookAt shows us its back, which reads as a left page.
const showsBack = (): boolean => {
  const normalX = -Math.sin(bookAt.angle);
  const normalHeight = Math.cos(bookAt.angle);
  const toEyeX = EYE_REACH * Math.sin(bookNow.yaw) - bookAt.x;
  const toEyeHeight = EYE_HEIGHT - bookAt.height;
  return normalX * toEyeX + normalHeight * toEyeHeight < 0;
};

// Light on the face of the leaf we see at the point in bookAt.
const leafLight = (isLeft: boolean): number => {
  const normalX = -Math.sin(bookAt.angle);
  const normalHeight = Math.cos(bookAt.angle);
  return (isLeft ? -1 : 1) * (normalX * -0.55 + normalHeight * 0.83);
};

// Puts a resting page's point in bookAt and returns the light on it.
const restingLight = (isLeft: boolean, u: number): number => {
  const x = isLeft ? -u : u;
  bookAt.x = x;
  bookAt.height = bookTop(x);
  const slope = ((bookTop(x + (isLeft ? -0.02 : 0.02)) - bookAt.height) / 0.02) * (isLeft ? -1 : 1);
  let light = (slope * 0.55 + 0.83) / Math.hypot(1, slope);
  // Turning leaves shade the page they hang over.
  for (let leaf = 0; leaf < LEAVES_IN_AIR; leaf++) {
    const tip = bookNow.tipX[leaf] * (isLeft ? -1 : 1);
    const height = bookNow.tipHeight[leaf];
    if (tip > 0) {
      light *=
        1 -
        0.4 *
          smoothstep(tip + 0.12, tip - 0.12, u) *
          smoothstep(0.2, 0.32, height) *
          (1 - height * 0.6);
    }
  }
  return light;
};

// Every page is a full grid sized from the grain count.
const placePage = (
  slot: number,
  i: number,
  allGrains: number,
  progress: number,
  grain: Grain,
): void => {
  const count = allGrains * 0.18;
  const rowsPerLine = Math.max(2, Math.round(Math.sqrt(count * BOOK_LONG) / LINES_PER_PAGE));
  const rows = rowsPerLine * LINES_PER_PAGE;
  const columns = Math.floor(count / rows);
  const u = (i % columns) / (columns - 1);
  const row = Math.floor(i / columns) % rows;
  const v = row / (rows - 1);
  const z = (0.5 - v) * BOOK_LONG;
  let isLeft = slot === LEFT_PAGE_SLOT;
  let light = 0;
  if (slot < LEAVES_IN_AIR) {
    bookLeaf(bookNow.turned[slot], u, v);
    isLeft = showsBack();
    light = leafLight(isLeft);
  } else {
    light = restingLight(isLeft, u);
  }
  const ink = printedInk(
    isLeft ? 1 - u : u,
    Math.floor(row / rowsPerLine),
    (row % rowsPerLine) / rowsPerLine,
    isLeft,
    progress,
  );
  grain.brightness = ink * (ink > 0.9 ? 1 : 0.42 + 0.72 * clamp(light)) + (u > 0.985 ? 0.2 : 0);
  bookPut(grain, bookAt.x, bookAt.height, z);
};

// Blanks a grain that lies behind a nearer surface.
const hideIfCovered = (member: number, grain: Grain): void => {
  const column = Math.round(((grain.x + BOOK_R) * BOOK_N) / 2 / BOOK_R);
  const row = Math.round(((grain.y + BOOK_R) * BOOK_N) / 2 / BOOK_R);
  if (column < 0 || row < 0 || column >= BOOK_N || row >= BOOK_N) return;
  // Grains of the leaves in the air get more slack than the rest.
  const slack = member < LEAVES_IN_AIR * GRAINS_PER_SLOT ? 0.022 : 0.007;
  if (grain.size < bookNear[row * BOOK_N + column] - slack) grain.size = grain.brightness = 0;
};

export const book: Formation = (index, share, _seed, progress, grain) => {
  bookPose(progress);
  const allGrains = share > 0 ? index / share : DEFAULT_GRAINS;
  const member = index % GROUP;
  const group = Math.floor(index / GROUP);
  if (member >= PAGE_GRAINS + EDGE_GRAINS) {
    const i = group * COVER_GRAINS + member - PAGE_GRAINS - EDGE_GRAINS;
    placeCover(i, allGrains, grain);
  } else if (member >= PAGE_GRAINS) {
    placeCutEdge(group * EDGE_GRAINS + member - PAGE_GRAINS, allGrains, grain);
  } else {
    const slot = Math.floor(member / GRAINS_PER_SLOT);
    const i = group * GRAINS_PER_SLOT + (member % GRAINS_PER_SLOT);
    placePage(slot, i, allGrains, progress, grain);
  }
  hideIfCovered(member, grain);
};
