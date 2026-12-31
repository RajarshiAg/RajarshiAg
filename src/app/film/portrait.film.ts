import type { PortraitGrid } from '../interfaces/portrait-grid.interface';
import type { PortraitTones } from '../interfaces/portrait-tones.interface';
import { clamp, mix } from './math.film';

type PortraitImage = CanvasImageSource & { naturalWidth: number; naturalHeight: number };

/** Where the photograph lies on the grid, in cells. */
interface Placement {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The share of the image's width that the face starts at, and how much it spans. */
const FACE_LEFT = 0.256;
const FACE_SPAN = 0.48;
/** Room the text needs on a narrow desktop, beside a share of the columns. */
const TEXT_WIDTH = 340;
/** The band of the photograph's height that holds the face. */
const FACE_TOP = 0.14;
const BODY_TOP = 0.66;

function place(image: PortraitImage, { columns, rows, cell, phone }: PortraitGrid): Placement {
  const ratio = image.naturalWidth / image.naturalHeight;
  let width = phone ? columns * 1.12 : rows * 0.96 * ratio;
  let x = phone ? (columns - width) / 2 : columns - width * 0.9;
  // Narrow desktop: the face spans 0.256 to 0.736 of the image, so hold it between the text and the right edge.
  const clear = columns * 0.2 + TEXT_WIDTH / cell;
  if (!phone && x + width * FACE_LEFT < clear) {
    width = Math.min(width, (columns - clear) / FACE_SPAN);
    x = clear - width * FACE_LEFT;
  }
  const height = width / ratio;
  const y = phone ? rows * 0.03 : rows - height;
  return { x, y, width, height };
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

/** Raises local contrast across the face and returns the values it changed, sorted. */
function sharpenFace(
  luminance: Float32Array,
  sharp: Float32Array,
  alpha: Float32Array,
  { columns, rows }: PortraitGrid,
  at: Placement,
): number[] {
  const face: number[] = [];
  for (let r = 2; r < rows - 2; r++)
    for (let c = 2; c < columns - 2; c++) {
      const i = r * columns + c;
      const depth = (r - at.y) / at.height;
      if (alpha[i] < 0.2 || depth < FACE_TOP || depth > BODY_TOP) continue;
      const near =
        (luminance[i - 1] + luminance[i + 1] + luminance[i - columns] + luminance[i + columns]) / 4;
      const far =
        (luminance[i - 2] +
          luminance[i + 2] +
          luminance[i - 2 * columns] +
          luminance[i + 2 * columns]) /
        4;
      const diff = luminance[i] - (near * 0.55 + far * 0.45);
      sharp[i] = clamp(luminance[i] + diff * (diff < 0 ? 1.28 : 0.77));
      face.push(sharp[i]);
    }
  return face.sort((a, b) => a - b);
}

/** Reads the photograph into a tone and a coverage for every grid cell. */
export function readPortrait(image: PortraitImage, grid: PortraitGrid): PortraitTones | null {
  const { columns, rows, phone } = grid;
  const count = columns * rows;
  const at = place(image, grid);
  const pixels = samplePixels(image, grid, at);
  if (!pixels) return null;
  const tone = new Float32Array(count);
  const alpha = new Float32Array(count);
  const luminance = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    alpha[i] = pixels[i * 4 + 3] / 255;
    luminance[i] =
      (0.2126 * pixels[i * 4] + 0.7152 * pixels[i * 4 + 1] + 0.0722 * pixels[i * 4 + 2]) / 255;
  }
  const sharp = luminance.slice();
  const face = sharpenFace(luminance, sharp, alpha, grid, at);
  // Stretch the face between its darker and lighter ends.
  const low = face[Math.floor(face.length * 0.12)] ?? 0.1;
  const high = face[Math.floor(face.length * 0.9)] ?? 0.7;
  for (let i = 0; i < count; i++) {
    const c = i % columns;
    const r = Math.floor(i / columns);
    const depth = (r - at.y) / at.height;
    const lit = clamp((sharp[i] - low) / Math.max(0.12, high - low)) ** 1.1 * 0.92;
    const body = luminance[i] < 0.45 ? 0.16 + luminance[i] * 0.22 : 0.42 + luminance[i] * 0.14;
    tone[i] = mix(lit, body, clamp((depth - BODY_TOP) / 0.06));
    // Fade the left and bottom edges of the photograph away.
    alpha[i] *=
      clamp((c - at.x) / (at.width * 0.16)) *
      clamp((at.y + at.height - r) / (phone ? at.height * 0.3 : at.height * 0.03));
  }
  return { tone, alpha };
}
