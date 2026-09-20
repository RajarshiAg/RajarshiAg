/**
 * Dither Helper
 *
 * Implements high-craft, theme-aware ordered dithering inspired by mauriciojuba.com:
 * 1. 8x8 Bayer matrix thresholding combined with spatial coordinate hash noise.
 * 2. Multi-octave sinusoidal wave plasma field (ambient background + ripples through portrait).
 * 3. Percentile-based contrast normalization (45th and 97th percentiles + power curve)
 *    so facial contours remain sharp and recognizable when quantized.
 * 4. Dual-theme Brand Bronze palette generation (flips cleanly between dark and light modes).
 */

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export type RgbTuple = readonly [number, number, number];

export interface DitherThemePalette {
  ground: RgbTuple;
  levels: readonly [RgbTuple, RgbTuple, RgbTuple, RgbTuple];
  isDark: boolean;
}

/** 8x8 Bayer threshold matrix normalized to integers 0..63 */
export const BAYER_8X8 = [
  [0, 48, 12, 60, 3, 51, 15, 63],
  [32, 16, 44, 28, 35, 19, 47, 31],
  [8, 56, 4, 52, 11, 59, 7, 55],
  [40, 24, 36, 20, 43, 27, 39, 23],
  [2, 50, 14, 62, 1, 49, 13, 61],
  [34, 18, 46, 30, 33, 17, 45, 29],
  [10, 58, 6, 54, 9, 57, 5, 53],
  [42, 26, 38, 22, 41, 25, 37, 21],
] as const;

/** Parse #rgb, #rrggbb, or rgb(...) string into [r, g, b] numbers (0-255). */
export function parseColor(colorStr: string): [number, number, number] {
  const s = colorStr.trim();
  if (s.startsWith('rgb')) {
    const match = s.match(/\d+/g);
    if (match && match.length >= 3) {
      return [+match[0], +match[1], +match[2]];
    }
  }
  const hex = s.replace('#', '');
  if (hex.length === 3) {
    return [
      parseInt(hex[0] + hex[0], 16),
      parseInt(hex[1] + hex[1], 16),
      parseInt(hex[2] + hex[2], 16),
    ];
  }
  if (hex.length === 6) {
    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
    ];
  }
  return [128, 128, 128];
}

export const parseHex = parseColor;

/** Rec. 709 relative luminance, 0..1. */
export function luminance(rgb: readonly [number, number, number]): number {
  return (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
}

/** Linear interpolation between two RGB colors. */
export function lerpRgb(a: RgbTuple, b: RgbTuple, t: number): [number, number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * clamped),
    Math.round(a[1] + (b[1] - a[1]) * clamped),
    Math.round(a[2] + (b[2] - a[2]) * clamped),
  ];
}

/**
 * Fast deterministic integer spatial coordinate hash for filmic dither noise.
 * Returns float in range [0, 1).
 */
export function coordHash(col: number, row: number): number {
  let r = (col * 374761393 + row * 668265263) | 0;
  r = Math.imul(r ^ (r >>> 13), 1274126177);
  return ((r ^ (r >>> 16)) >>> 0) / 4294967295;
}

/**
 * Multi-octave sinusoidal wave generator (matches Juba's fluid smoke/plasma field).
 * Returns ambient intensity factor roughly in [0.05, 0.75].
 */
export function sampleWave(col: number, row: number, time: number, speed = 0.0013): number {
  const q = time * speed;
  const ie = col + 6 * Math.sin(row * 0.08 + q * 0.6);
  const de = row + 6 * Math.cos(col * 0.09 - q * 0.5);
  const pe =
    Math.sin(ie * 0.09 + q * 0.9) +
    Math.sin(de * 0.11 - q * 0.7) +
    Math.sin((ie + de) * 0.06 + q * 0.5);
  return (pe / 3) * 0.5 + 0.12;
}

/**
 * Dynamically stretches contrast of a portrait's luminance buffer.
 * Samples the 45th and 97th percentiles to map midtones and highlights,
 * then applies a 0.85 power curve so facial features stay crisp in 4-level dither.
 */
export function normalizeContrast(lumArray: Float32Array): Float32Array {
  // Count valid non-background pixels
  let validCount = 0;
  for (let i = 0; i < lumArray.length; i++) {
    if (lumArray[i] > 0.01) validCount++;
  }
  if (validCount === 0) return lumArray;

  const validLums = new Float32Array(validCount);
  let idx = 0;
  for (let i = 0; i < lumArray.length; i++) {
    if (lumArray[i] > 0.01) {
      validLums[idx++] = lumArray[i];
    }
  }
  validLums.sort();

  const p45 = validLums[Math.floor(validLums.length * 0.45)];
  const p97 = validLums[Math.floor(validLums.length * 0.97)];
  const span = Math.max(0.05, p97 - p45);

  const result = new Float32Array(lumArray.length);
  for (let i = 0; i < lumArray.length; i++) {
    if (lumArray[i] <= 0.01) {
      result[i] = 0;
      continue;
    }
    const normalized = (lumArray[i] - p45) / span;
    result[i] = Math.pow(Math.min(1, Math.max(0, normalized)), 0.85);
  }
  return result;
}

export interface PortraitTones {
  darkTone: Float32Array;
  lightInk: Float32Array;
}

/**
 * Normalizes portrait luminance with face-priority contrast stretching and torso attenuation.
 *
 * Prevents bright shirts (e.g. white collared shirts) from dominating the dynamic range
 * and turning facial features into black ground shadows.
 *
 * 1. Samples luminance percentiles strictly from the facial region (relY in [0.14, 0.52]).
 * 2. Maps facial highlights to Level 3 / vibrant bronze and facial shadows to dark ground.
 * 3. Smoothly transitions (relY in [0.50, 0.60]) into the torso.
 * 4. Subdues shirt luminance to midtone bronze in Dark Mode, and clean parchment in Light Mode.
 * 5. Applies downward dissolve so the torso seamlessly dissolves into the ambient wave field.
 */
export interface PortraitOptions {
  faceBrightness?: number;
  faceContrast?: number;
  faceSharpness?: number;
  shirtBrightness?: number;
  faceTopRelY?: number;
  faceBottomRelY?: number;
  torsoRelY?: number;
  dissolveRelY?: number;
}

export function normalizePortraitLuminance(
  rawLum: Float32Array,
  rawAlpha: Float32Array,
  cols: number,
  rows: number,
  posY: number,
  fitH: number,
  options?: PortraitOptions,
): PortraitTones {
  const total = cols * rows;
  const darkTone = new Float32Array(total);
  const lightInk = new Float32Array(total);

  const faceBrightness = options?.faceBrightness ?? 0.76;
  const faceContrast = options?.faceContrast ?? 1.15;
  const faceSharpness = options?.faceSharpness ?? 0.85;
  const shirtBrightness = options?.shirtBrightness ?? 0.42;
  const faceTopRelY = options?.faceTopRelY ?? 0.14;
  const faceBottomRelY = options?.faceBottomRelY ?? 0.52;
  const torsoRelY = options?.torsoRelY ?? 0.50;
  const dissolveRelY = options?.dissolveRelY ?? 0.72;

  // Enhance local feature contrast (eyes, pupils, lip line) across the facial region
  const processedLum = new Float32Array(rawLum);
  if (faceSharpness > 0.01 && cols > 6 && rows > 6) {
    const rMin = Math.max(2, Math.floor(posY + fitH * faceTopRelY));
    const rMax = Math.min(rows - 3, Math.ceil(posY + fitH * faceBottomRelY));

    for (let r = rMin; r <= rMax; r++) {
      const rowOffset = r * cols;

      for (let c = 2; c < cols - 2; c++) {
        const idx = rowOffset + c;
        if (rawAlpha[idx] < 0.2) continue;

        // Radius-1 local average
        const avg1 =
          (rawLum[(r - 1) * cols + c] +
            rawLum[(r + 1) * cols + c] +
            rawLum[rowOffset + c - 1] +
            rawLum[rowOffset + c + 1]) *
          0.25;

        // Radius-2 local average
        const avg2 =
          (rawLum[(r - 2) * cols + c] +
            rawLum[(r + 2) * cols + c] +
            rawLum[rowOffset + c - 2] +
            rawLum[rowOffset + c + 2]) *
          0.25;

        const localAvg = avg1 * 0.55 + avg2 * 0.45;
        const diff = rawLum[idx] - localAvg;

        // Accentuate micro-contrast: deepen dark features (pupils, eyelids, lip crease)
        const boost = diff < 0 ? faceSharpness * 1.5 : faceSharpness * 0.9;
        const val = rawLum[idx] + diff * boost;
        processedLum[idx] = Math.min(1, Math.max(0, val));
      }
    }
  }

  // Collect luminance values strictly within the face/head region
  const faceLums: number[] = [];
  for (let r = 0; r < rows; r++) {
    const relY = (r - posY) / fitH;
    if (relY < faceTopRelY || relY > faceBottomRelY) continue;
    const rowOffset = r * cols;
    for (let c = 0; c < cols; c++) {
      const idx = rowOffset + c;
      if (rawAlpha[idx] > 0.1) {
        faceLums.push(processedLum[idx]);
      }
    }
  }

  // Fallback if no valid face pixels found (e.g. image outside viewport or blank)
  if (faceLums.length === 0) {
    for (let i = 0; i < total; i++) {
      darkTone[i] = processedLum[i];
      lightInk[i] = Math.max(0, 1 - processedLum[i]);
    }
    return { darkTone, lightInk };
  }

  faceLums.sort((a, b) => a - b);
  const pLow = faceLums[Math.floor(faceLums.length * 0.12)] ?? 0.11;
  const pHigh = faceLums[Math.floor(faceLums.length * 0.90)] ?? 0.70;
  const span = Math.max(0.12, pHigh - pLow);

  const dissolveSpan = Math.max(0.01, 1 - dissolveRelY);

  for (let r = 0; r < rows; r++) {
    const relY = (r - posY) / fitH;
    const rowOffset = r * cols;

    for (let c = 0; c < cols; c++) {
      const idx = rowOffset + c;
      if (rawAlpha[idx] <= 0.02) continue;

      const raw = processedLum[idx];
      const faceNorm = Math.min(1, Math.max(0, (raw - pLow) / span));

      // Torso transition (0 = face, 1 = torso)
      const tTorso = Math.min(1, Math.max(0, (relY - torsoRelY) / 0.08));
      // Downward dissolve fade only near the very bottom of hero
      const tDissolve = Math.max(0, 1 - Math.pow(Math.max(0, (relY - dissolveRelY) / dissolveSpan), 1.6));

      // --- Dark Mode ---
      // Calibrated face curve: sharp likeness, crisp glasses/eyes, authentic skin midtones
      const faceDark = Math.pow(faceNorm, faceContrast) * faceBrightness;
      // Torso: visible shirt connecting to neck and shoulders, dark tie
      const isTie = raw < 0.45;
      const torsoDark =
        (isTie ? 0.16 + raw * 0.22 : shirtBrightness + Math.min(1, raw) * 0.14) * tDissolve;
      darkTone[idx] = faceDark * (1 - tTorso) + torsoDark * tTorso;

      // --- Light Mode ---
      // Face: hair, glasses, pupils = dark ink; skin = subtle stippling; highlights = parchment
      const faceInk = Math.pow(1 - faceNorm, 0.75) * 0.75 + (1 - faceNorm) * 0.25;
      // Torso: tie = dark ink, shirt = subtle collar and seam tone
      const torsoInk = (isTie ? (1 - raw * 1.3) * 0.88 : (1 - raw) * 0.45 + 0.05) * tDissolve;
      lightInk[idx] = faceInk * (1 - tTorso) + torsoInk * tTorso;
    }
  }

  return { darkTone, lightInk };
}

/**
 * Build the 4-level Brand Bronze palette based on current CSS custom properties.
 *
 * In Dark mode:
 *   Ground is #0e0e0e. Levels step through dark, rich burnished bronze shades.
 * In Light mode:
 *   Ground is #e1d9c1. Levels step from light cream through deep bronze into dark ink #0e0e0e.
 */
export function buildBronzePalette(
  groundStr: string,
  accentStr: string,
  fgStr: string,
  customDarkLevels?: readonly [RgbTuple, RgbTuple, RgbTuple, RgbTuple],
): DitherThemePalette {
  const ground = parseColor(groundStr);
  const accent = parseColor(accentStr);
  const fg = parseColor(fgStr);
  const isDark = luminance(ground) < 0.5;

  if (isDark) {
    // Dark mode: dark burnished bronze shades (not bright cream or neon gold)
    return {
      ground,
      levels: customDarkLevels ?? [
        [34, 25, 16],
        [68, 50, 30],
        [116, 84, 48],
        [168, 126, 78],
      ],
      isDark: true,
    };
  } else {
    // Light mode:
    // Ground is warm parchment. Ink increases with level.
    return {
      ground,
      levels: [
        [205, 194, 168],
        [165, 145, 110],
        [116, 80, 38],
        [14, 14, 14],
      ],
      isDark: false,
    };
  }
}

/** Backward-compatible helper for existing tests */
export function buildRamp(
  palette: { ground: string; fg: string; invert: boolean },
  levels: number,
  intensity = 1,
): string[] {
  const g = parseColor(palette.ground);
  const f = parseColor(palette.fg);
  return Array.from({ length: levels }, (_, i) => {
    const t = (levels === 1 ? 0 : i / (levels - 1)) * intensity;
    const [r, gr, b] = lerpRgb(g, f, t);
    return `rgb(${r},${gr},${b})`;
  });
}

/** Backward-compatible cell quantizer */
export function cellLevel(
  lum: number,
  col: number,
  row: number,
  levels: number,
  invert: boolean,
): number {
  const tone = invert ? 1 - lum : lum;
  const threshold = BAYER_8X8[row & 7][col & 7] / 64 - 0.5;
  const level = Math.round(tone * (levels - 1) + threshold);
  return Math.min(levels - 1, Math.max(0, level));
}
