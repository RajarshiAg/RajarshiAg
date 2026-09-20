import { describe, expect, it } from 'vitest';

import {
  BAYER_8X8,
  buildBronzePalette,
  buildRamp,
  cellLevel,
  coordHash,
  luminance,
  normalizeContrast,
  normalizePortraitLuminance,
  parseColor,
  sampleWave,
} from './dither.helper';

describe('dither helper', () => {
  it('parses both hex forms and rgb formats', () => {
    expect(parseColor('#0e0e0e')).toEqual([14, 14, 14]);
    expect(parseColor('#fff')).toEqual([255, 255, 255]);
    expect(parseColor('rgb(237, 231, 214)')).toEqual([237, 231, 214]);
  });

  it('ramps from ground to foreground across the levels', () => {
    const ramp = buildRamp({ ground: '#000000', fg: '#ffffff', invert: false }, 6);
    expect(ramp).toHaveLength(6);
    expect(ramp[0]).toBe('rgb(0,0,0)');
    expect(ramp[5]).toBe('rgb(255,255,255)');
  });

  it('keeps the brightest cell short of the foreground when capped', () => {
    const ramp = buildRamp({ ground: '#000000', fg: '#ffffff', invert: false }, 6, 0.42);
    expect(ramp[0]).toBe('rgb(0,0,0)');
    expect(ramp[5]).toBe('rgb(107,107,107)');
  });

  it('generates consistent pseudo-random coordinate hash values in [0, 1)', () => {
    const h1 = coordHash(10, 20);
    const h2 = coordHash(10, 20);
    const h3 = coordHash(11, 20);
    expect(h1).toBe(h2);
    expect(h1).toBeGreaterThanOrEqual(0);
    expect(h1).toBeLessThan(1);
    expect(h1).not.toBe(h3);
  });

  it('samples sinusoidal wave with smooth continuity', () => {
    const w1 = sampleWave(50, 50, 1000);
    const w2 = sampleWave(51, 50, 1000);
    expect(w1).toBeGreaterThan(-1);
    expect(w1).toBeLessThan(2);
    expect(Math.abs(w1 - w2)).toBeLessThan(0.2);
  });

  it('stretches portrait contrast using percentiles', () => {
    const raw = new Float32Array([0, 0.2, 0.4, 0.6, 0.8, 1.0]);
    const normalized = normalizeContrast(raw);
    expect(normalized).toHaveLength(6);
    expect(normalized[0]).toBe(0);
    expect(normalized[5]).toBe(1);
  });

  it('builds a reactive brand bronze palette for both dark and light themes', () => {
    const darkPalette = buildBronzePalette('#0e0e0e', '#cb9c5e', '#ede7d6');
    expect(darkPalette.isDark).toBe(true);
    expect(darkPalette.levels).toHaveLength(4);
    // Dark mode: higher level = brighter
    expect(luminance(darkPalette.levels[3])).toBeGreaterThan(luminance(darkPalette.levels[0]));
    expect(luminance(darkPalette.levels[0])).toBeGreaterThan(luminance(darkPalette.ground));

    const lightPalette = buildBronzePalette('#e1d9c1', '#745026', '#0e0e0e');
    expect(lightPalette.isDark).toBe(false);
    expect(lightPalette.levels).toHaveLength(4);
    // Light mode: higher level = darker ink
    expect(luminance(lightPalette.levels[3])).toBeLessThan(luminance(lightPalette.levels[0]));
    expect(luminance(lightPalette.levels[0])).toBeLessThan(luminance(lightPalette.ground));
  });

  it('inverts through the ramp, so a light ground turns the bright subject to ink', () => {
    const dark = buildRamp({ ground: '#0e0e0e', fg: '#ede7d6', invert: false }, 6);
    const light = buildRamp({ ground: '#e1d9c1', fg: '#0e0e0e', invert: true }, 6);
    expect(luminance(parseColor(dark[5]))).toBeGreaterThan(luminance(parseColor(dark[0])));
    expect(luminance(parseColor(light[5]))).toBeLessThan(luminance(parseColor(light[0])));
  });

  it('normalizes portrait luminance preserving face visibility against bright white shirt', () => {
    const cols = 10;
    const rows = 100;
    const rawLum = new Float32Array(cols * rows);
    const rawAlpha = new Float32Array(cols * rows);

    // Populate rows 20..45 as face (lum 0.15 to 0.65)
    for (let r = 20; r <= 45; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        rawAlpha[idx] = 1.0;
        // Face has shadows (0.15), midtones (0.50), and highlights (0.65)
        rawLum[idx] = 0.15 + (c / cols) * 0.50;
      }
    }

    // Populate rows 65..95 as white shirt (lum 0.95)
    for (let r = 65; r <= 95; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        rawAlpha[idx] = 1.0;
        rawLum[idx] = 0.95; // Bright white shirt
      }
    }

    const { darkTone, lightInk } = normalizePortraitLuminance(
      rawLum,
      rawAlpha,
      cols,
      rows,
      0,
      rows,
    );

    // Face highlights (e.g. c = 9 on row 30) should be bright and visible in dark mode
    const faceHighlightIdx = 30 * cols + 9;
    expect(darkTone[faceHighlightIdx]).toBeGreaterThan(0.70);

    // Face shadow (c = 0 on row 30) should be near zero in dark mode
    const faceShadowIdx = 30 * cols + 0;
    expect(darkTone[faceShadowIdx]).toBeLessThan(0.10);

    // White shirt on row 70 should be a visible midtone (0.40 - 0.65), grounding the head to the body
    const shirtIdx = 70 * cols + 5;
    expect(darkTone[shirtIdx]).toBeGreaterThan(0.40);
    expect(darkTone[shirtIdx]).toBeLessThan(0.65);

    // In Light mode:
    // Face shadow should map to high ink density (> 0.80)
    expect(lightInk[faceShadowIdx]).toBeGreaterThan(0.80);
    // Face highlight should map to low ink density (< 0.20)
    expect(lightInk[faceHighlightIdx]).toBeLessThan(0.20);
    // Shirt should dissolve towards bottom: row 95 is much lower than row 70
    expect(darkTone[95 * cols + 5]).toBeLessThan(darkTone[70 * cols + 5]);
  });
});
