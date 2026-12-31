import type { Placement } from '../interfaces/placement.interface';
import type { PortraitImage } from '../types/portrait-image';
import type { PortraitGrid } from '../interfaces/portrait-grid.interface';
import type { PortraitTones } from '../interfaces/portrait-tones.interface';
import { HERO_LOOK } from './hero-look.film';
import { clamp } from './math.film';
import { SLIM_BREAKPOINT, PHONE_BREAKPOINT } from './picture-box.film';

/** On a phone the photograph runs past both edges, but leaves the text its half. */
const PHONE_WIDTH = 1.12;
const PHONE_HEIGHT = 0.54;
/** Slightly above the stage: the photo has empty space over the hair. */
const PHONE_TOP = -0.02;
/** The share of the photograph's width that the face starts at, and how much it spans. */
const FACE_LEFT = 0.256;
const FACE_SPAN = 0.48;
/** Room the text needs beside the face on a tablet, in pixels and as a share of the columns. */
const TEXT_WIDTH = 340;
const TEXT_SHARE = 0.2;
/** Bands of the photograph's height. */
const FACE_TOP = 0.2;
const FACE_BOTTOM = 0.76;
const TORSO_TOP = 0.78;
const DISSOLVE_TOP = 0.98;

/** Desktop keeps the original hero's place; phones and tablets take the locked design's. */
function place(
  image: PortraitImage,
  { columns, pictureRows, width: stageWidth }: PortraitGrid,
): Placement {
  const ratio = image.naturalWidth / image.naturalHeight;
  if (stageWidth < PHONE_BREAKPOINT) {
    const width = Math.min(columns * PHONE_WIDTH, pictureRows * PHONE_HEIGHT * ratio);
    const height = width / ratio;
    return { x: (columns - width) / 2, y: pictureRows * PHONE_TOP, width, height, melt: 0.3 };
  }
  let width = pictureRows * 0.96 * ratio;
  let x = columns - width * 0.9;
  const clear = columns * TEXT_SHARE + (TEXT_WIDTH * columns) / stageWidth;
  if (stageWidth < SLIM_BREAKPOINT && x + width * FACE_LEFT < clear) {
    width = Math.min(width, (columns - clear) / FACE_SPAN);
    x = clear - width * FACE_LEFT;
  }
  const height = width / ratio;
  return { x, y: pictureRows - height, width, height, melt: 0.03 };
}

/** The photograph drawn at one pixel per cell, as RGBA. Null without a 2D context. */
function samplePixels(
  image: PortraitImage,
  { columns, rows }: PortraitGrid,
  at: Placement,
): Uint8ClampedArray | null {
  const canvas = document.createElement('canvas');
  canvas.width = columns;
  canvas.height = rows;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, at.x, at.y, at.width, at.height);
  return context.getImageData(0, 0, columns, rows).data;
}

/** Brightness as black-and-white film sees it: red is held back, so lips stay darker than skin. */
function filmLuminance(red: number, green: number, blue: number): number {
  const lips = Math.max(0, red - green - 0.1) * 0.7;
  return Math.max(0, red * 0.299 + green * 0.587 + blue * 0.114 - lips);
}

/** Deepens dark features and lifts light ones across the face. */
function sharpenFace(
  luminance: Float32Array,
  alpha: Float32Array,
  { columns, rows }: PortraitGrid,
  at: Placement,
): Float32Array {
  const sharp = luminance.slice();
  const top = Math.max(2, Math.floor(at.y + at.height * FACE_TOP));
  const bottom = Math.min(rows - 3, Math.ceil(at.y + at.height * FACE_BOTTOM));
  for (let row = top; row <= bottom; row++) {
    for (let column = 2; column < columns - 2; column++) {
      const i = row * columns + column;
      if (alpha[i] < 0.2) continue;
      const near =
        (luminance[i - columns] + luminance[i + columns] + luminance[i - 1] + luminance[i + 1]) / 4;
      const far =
        (luminance[i - 2 * columns] +
          luminance[i + 2 * columns] +
          luminance[i - 2] +
          luminance[i + 2]) /
        4;
      const detail = luminance[i] - (near * 0.55 + far * 0.45);
      const boost = HERO_LOOK.face.sharpness * (detail < 0 ? 1.5 : 0.9);
      sharp[i] = clamp(luminance[i] + detail * boost);
    }
  }
  return sharp;
}

/** The darker and lighter ends of the face, so a bright shirt cannot flatten it. */
function faceRange(
  sharp: Float32Array,
  alpha: Float32Array,
  columns: number,
  at: Placement,
): { low: number; span: number } {
  const face = sharp
    .filter((_, i) => {
      const depth = (Math.floor(i / columns) - at.y) / at.height;
      return alpha[i] > 0.1 && depth >= FACE_TOP && depth <= FACE_BOTTOM;
    })
    .sort();
  const low = face[Math.floor(face.length * 0.12)] ?? 0.11;
  const high = face[Math.floor(face.length * 0.9)] ?? 0.7;
  return { low, span: Math.max(0.12, high - low) };
}

function shirtTone(luminance: number, depth: number): number {
  const tie = luminance < 0.45;
  const cloth = tie
    ? 0.16 + luminance * 0.22
    : HERO_LOOK.shirt.brightness + Math.min(1, luminance) * 0.14;
  const dissolve = Math.max(0, (depth - DISSOLVE_TOP) / (1 - DISSOLVE_TOP)) ** 1.6;
  return cloth * Math.max(0, 1 - dissolve);
}

/** Reads the photograph into a tone and a coverage for every grid cell. */
export function readPortrait(image: PortraitImage, grid: PortraitGrid): PortraitTones | null {
  const { columns, rows } = grid;
  const at = place(image, grid);
  const pixels = samplePixels(image, grid, at);
  if (!pixels) return null;
  const count = columns * rows;
  const alpha = Float32Array.from({ length: count }, (_, i) => pixels[i * 4 + 3] / 255);
  const luminance = Float32Array.from(
    { length: count },
    (_, i) =>
      filmLuminance(pixels[i * 4] / 255, pixels[i * 4 + 1] / 255, pixels[i * 4 + 2] / 255) *
      alpha[i],
  );
  const sharp = sharpenFace(luminance, alpha, grid, at);
  const { low, span } = faceRange(sharp, alpha, columns, at);
  const tone = new Float32Array(count);
  const cover = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    if (alpha[i] <= 0.01) continue;
    const column = i % columns;
    const row = Math.floor(i / columns);
    const depth = (row - at.y) / at.height;
    // The left and bottom edges of the photograph melt into the background.
    const left = clamp((column - at.x) / Math.max(1, at.width * 0.16));
    const bottom = clamp((at.y + at.height - row) / Math.max(1, at.height * at.melt));
    cover[i] = alpha[i] * left * bottom;
    if (alpha[i] <= 0.02) continue;
    const face =
      clamp((sharp[i] - low) / span) ** HERO_LOOK.face.contrast * HERO_LOOK.face.brightness;
    const torso = clamp((depth - TORSO_TOP) / 0.08);
    tone[i] = face * (1 - torso) + shirtTone(sharp[i], depth) * torso;
  }
  return { tone, cover };
}
