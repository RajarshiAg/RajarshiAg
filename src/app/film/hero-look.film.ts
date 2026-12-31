import type { PortraitTones } from '../interfaces/portrait-tones.interface';

/**
 * The look of the landing portrait, tuned by hand over many trials. These are the
 * dials to turn when it needs to change; nothing else in the film alters it.
 */
export const HERO_LOOK = {
  /** Size of one grain in CSS pixels: 6 fine, 8 halftone, 10 newspaper print. */
  cellSize: 6,
  /** The same on a phone, where the face is small and needs finer grains to be recognised. */
  phoneCellSize: 2,
  face: {
    /** 0.65 moody, 0.72 balanced, 0.85 bright. */
    brightness: 0.72,
    /** 1 linear, 1.35 defined contours, 1.5 deep contrast. */
    contrast: 1.38,
    /** Micro-contrast of eyes, glasses and lips: 0 soft, 0.95 crisp. */
    sharpness: 0.99,
  },
  shirt: { brightness: 0.38 },
  /** How strongly the drifting light ripples across the face: 0 none, 0.32 noticeable. */
  waveOnPhoto: 0.36,
  /** How strongly the pointer lights the photo: 0 none, 0.5 vibrant. */
  pointerOnPhoto: 0.6,
  /** Strength of the pointer's light on the background, and its squared reach in grains. */
  pointerLight: 0.4,
  pointerReach: 1000,
  /** How quickly the light follows the pointer: lower is floatier. */
  pointerDamping: 0.13,
  /** The space kept clear under the portrait for the page's footer, in CSS pixels. */
  footer: 48,
} as const;

/** Tones above each limit take the next bronze; the brightnesses are stops of the ramp. */
const DEEP = 0.15;
const WARM = 0.35;
const RICH = 0.6;
const LIGHT = 0.8;

/** 8 x 8 ordered dither matrix. */
export const BAYER = [
  0, 48, 12, 60, 3, 51, 15, 63, 32, 16, 44, 28, 35, 19, 47, 31, 8, 56, 4, 52, 11, 59, 7, 55, 40, 24,
  36, 20, 43, 27, 39, 23, 2, 50, 14, 62, 1, 49, 13, 61, 34, 18, 46, 30, 33, 17, 45, 29, 10, 58, 6,
  54, 9, 57, 5, 53, 42, 26, 38, 22, 41, 25, 37, 21,
];

/** Film grain: a repeatable number in 0..1 for each cell. */
function cellNoise(column: number, row: number): number {
  let bits = (column * 374761393 + row * 668265263) | 0;
  bits = Math.imul(bits ^ (bits >>> 13), 1274126177);
  return ((bits ^ (bits >>> 16)) >>> 0) / 4294967295;
}

/** The dither each cell adds to its tone. The noise is held back on the portrait. */
export function heroDither(columns: number, count: number, cover: Float32Array): Float32Array {
  return Float32Array.from({ length: count }, (_, i) => {
    const column = i % columns;
    const row = Math.floor(i / columns);
    const bayer = BAYER[(row & 7) * 8 + (column & 7)] / 64 - 0.5;
    const noise = (cellNoise(column, row) - 0.5) * (1 - cover[i] * 0.7);
    return (bayer * 0.6 + noise * 0.5) * 0.48;
  });
}

/** The brightness of one cell of the landing picture. */
export function heroBrightness(
  { tone, cover }: PortraitTones,
  dither: Float32Array,
  i: number,
  wave: number,
  light: number,
): number {
  const share = cover[i];
  const background = wave + light;
  const photo = tone[i] + (wave - 0.18) * HERO_LOOK.waveOnPhoto + light * HERO_LOOK.pointerOnPhoto;
  const value = background * (1 - share) + photo * share + dither[i];
  if (value > 0.78) return LIGHT;
  if (value > 0.52) return RICH;
  if (value > 0.34) return WARM;
  return value > 0.18 ? DEEP : 0;
}
