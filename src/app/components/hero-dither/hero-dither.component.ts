import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  effect,
  inject,
  viewChild,
} from '@angular/core';

import { prefersReducedMotion } from '../../helpers/reduced-motion.helper';
import { PointerTracker } from '../../services/pointer-tracker.service';
import { ThemeService } from '../../services/theme.service';
import {
  BAYER_8X8,
  buildBronzePalette,
  coordHash,
  normalizePortraitLuminance,
  sampleWave,
  type DitherThemePalette,
  type RgbTuple,
} from '../../helpers/dither.helper';

/**
 * DITHER_CONFIG
 *
 * Direct control panel for the hero dither effect.
 * You can adjust any of these values directly to customize the look, tone, contrast, and motion.
 */
export const DITHER_CONFIG = {
  /**
   * Size of each dither cell in CSS pixels:
   * - 6 = fine/detailed (more photographic)
   * - 8 = balanced retro-graphic halftone (Mauricio Juba aesthetic)
   * - 10 = chunky, bold newspaper print
   */
  cellSize: 6,

  /**
   * Fluid wave animation speed:
   * Controls how quickly the organic sinusoidal smoke waves billow and morph.
   * - 0.0006 = slow, meditative drift
   * - 0.0013 = smooth, continuous billowing smoke (Juba aesthetic)
   * - 0.0022 = rapid, energetic ripples
   */
  waveSpeed: 0.0013,

  /** Pointer tracking damping factor (lower = smoother/floatier, higher = snappier) */
  pointerDamping: 0.13,

  /** Facial tone calibration in Dark Mode */
  face: {
    /** Face brightness multiplier (e.g. 0.65 = darker/moodier, 0.72 = balanced, 0.85 = bright) */
    brightness: 0.72,
    /** Face contrast exponent (1.0 = linear, 1.35 = defined 3D contours, 1.50 = deep contrast) */
    contrast: 1.38,
    /** Micro-contrast sharpness for eyes, pupils, glasses, and lips (0.0 = soft, 0.95 = crisp distinct features) */
    sharpness: 0.99,
  },

  /** Shirt / torso tone calibration */
  shirt: {
    /** Base brightness of the shirt (e.g. 0.30 = subdued, 0.38 = clear midtone, 0.50 = bright) */
    brightness: 0.38,
  },

  /**
   * Wave interaction on the photo:
   * How strongly the organic sinusoidal waves ripple across your face and shirt (0.0 = static photo, 0.32 = noticeable ripples)
   */
  waveOnPhotoStrength: 0.36,

  /**
   * Cursor interaction on the photo:
   * How strongly the cursor illuminates the face and shirt when hovering (0.0 = no spotlight, 0.50 = vibrant spotlight)
   */
  cursorOnPhotoStrength: 0.60,

  /** Radius squared of cursor spotlight influence (in buffer pixels) */
  cursorRadiusSq: 1000,

  /**
   * Dark Mode burnished bronze palette:
   * 4 RGB levels from deepest shadow to highest highlight.
   * Adjust these RGB values if you want a warmer, darker, or more golden bronze.
   */
  darkBronzePalette: [
    [30, 22, 14],   // Level 0: deep shadow bronze
    [64, 46, 28],   // Level 1: warm bronze midtone
    [112, 80, 46],  // Level 2: rich dark bronze
    [160, 118, 72], // Level 3: subdued bronze highlight
  ] as const satisfies readonly [RgbTuple, RgbTuple, RgbTuple, RgbTuple],
};

/**
 * Hero Dither Background:
 * An organic, continuous sinusoidal fluid wave field and high-contrast portrait
 * resolved into an 8x8 Bayer + spatial hash ordered dither.
 *
 * Sized to 1/8th viewport resolution and hardware-scaled by the browser GPU.
 * Writes directly to an ImageData buffer and blits with a single ctx.putImageData() call per frame.
 * Dynamically inverts between Dark Mode (bronze/cream on #0e0e0e) and Light Mode (bronze/ink on #e1d9c1).
 */
@Component({
  selector: 'app-hero-dither',
  templateUrl: './hero-dither.component.html',
  styleUrl: './hero-dither.component.scss',
})
export class HeroDither {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly pointer = inject(PointerTracker);
  private readonly theme = inject(ThemeService);
  private readonly injector = inject(Injector);
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const canvas = this.canvasRef().nativeElement;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const still = prefersReducedMotion();
      const hasFinePointer = matchMedia('(pointer: fine)').matches;

      let cols = 0;
      let rows = 0;
      let fitW = 0;
      let fitH = 0;
      let posX = 0;
      let posY = 0;
      let imgData: ImageData | null = null;
      let palette: DitherThemePalette | null = null;
      let portraitDarkTone: Float32Array | null = null;
      let portraitLightInk: Float32Array | null = null;
      let portraitAlpha: Float32Array | null = null;
      let imageLoaded = false;
      let px = 0.65;
      let py = 0.45;
      let frame = 0;
      let isVisible = true;

      const image = new Image();
      image.decoding = 'async';

      const readPalette = (): DitherThemePalette => {
        const style = getComputedStyle(document.documentElement);
        const ground = style.getPropertyValue('--ground').trim() || '#0e0e0e';
        const accent = style.getPropertyValue('--accent').trim() || '#cb9c5e';
        const fg = style.getPropertyValue('--fg').trim() || '#ede7d6';
        return buildBronzePalette(ground, accent, fg, DITHER_CONFIG.darkBronzePalette);
      };

      const rasterizePortrait = () => {
        if (!imageLoaded || cols < 1 || rows < 1) return;

        const offscreen = document.createElement('canvas');
        offscreen.width = cols;
        offscreen.height = rows;
        const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
        if (!offCtx) return;
        offCtx.imageSmoothingEnabled = true;
        offCtx.imageSmoothingQuality = 'high';

        const ratio = image.naturalWidth / image.naturalHeight;
        // Detect whether portrait is a cropped headshot (ratio >= 0.95) or full torso (ratio < 0.95)
        const isCropped = ratio >= 0.95;
        const isMobile = cols < 75;
        const isTablet = cols >= 75 && cols < 130;

        if (isMobile) {
          // On mobile portrait: scale to upper half of viewport so headline has room below
          fitW = Math.min(cols * 0.92, rows * 0.44 * ratio);
          fitH = fitW / ratio;
          posX = (cols - fitW) * 0.5;
          posY = rows * 0.05;
        } else if (isTablet) {
          fitH = rows * (isCropped ? 0.88 : 0.95);
          fitW = fitH * ratio;
          posX = (cols - fitW) * 0.5;
          posY = rows - fitH;
        } else {
          // Desktop: editorial proportions anchoring right 45% of stage, matching section bottom
          fitH = rows * (isCropped ? 0.96 : 1.14);
          fitW = fitH * ratio;
          posX = cols - fitW * (isCropped ? 0.90 : 0.94);
          posY = rows - fitH;
        }

        offCtx.drawImage(image, posX, posY, fitW, fitH);
        const pxData = offCtx.getImageData(0, 0, cols, rows).data;

        const rawLum = new Float32Array(cols * rows);
        portraitAlpha = new Float32Array(cols * rows);

        for (let i = 0; i < cols * rows; i++) {
          const p = i * 4;
          const a = pxData[p + 3] / 255;
          portraitAlpha[i] = a;

          const r = pxData[p] / 255;
          const g = pxData[p + 1] / 255;
          const b = pxData[p + 2] / 255;

          // Portrait panchromatic spectral response:
          // Enhances facial feature definition (lips and eye contours) by subtracting
          // red chrominance excess (r - g), preventing pink/red lips from washing out into skin.
          const lipExcess = Math.max(0, (r - g) - 0.10) * 0.70;
          const baseLum = r * 0.299 + g * 0.587 + b * 0.114;
          rawLum[i] = Math.max(0, baseLum - lipExcess) * a;
        }

        const tones = normalizePortraitLuminance(
          rawLum,
          portraitAlpha,
          cols,
          rows,
          posY,
          fitH,
          {
            faceBrightness: DITHER_CONFIG.face.brightness,
            faceContrast: DITHER_CONFIG.face.contrast,
            faceSharpness: DITHER_CONFIG.face.sharpness,
            shirtBrightness: DITHER_CONFIG.shirt.brightness,
            faceTopRelY: isCropped ? 0.20 : 0.14,
            faceBottomRelY: isCropped ? 0.76 : 0.52,
            torsoRelY: isCropped ? 0.78 : 0.50,
            dissolveRelY: isCropped ? 0.98 : 0.72,
          },
        );
        portraitDarkTone = tones.darkTone;
        portraitLightInk = tones.lightInk;
      };

      const measure = (): boolean => {
        const rect = this.host.nativeElement.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) return false;

        const newCols = Math.max(1, Math.ceil(rect.width / DITHER_CONFIG.cellSize));
        const newRows = Math.max(1, Math.ceil(rect.height / DITHER_CONFIG.cellSize));

        if (newCols !== cols || newRows !== rows) {
          cols = newCols;
          rows = newRows;
          canvas.width = cols;
          canvas.height = rows;
          imgData = ctx.createImageData(cols, rows);
          rasterizePortrait();
        }

        palette = readPalette();
        return true;
      };

      const renderFrame = (time: number) => {
        if (!palette || !imgData || cols < 1 || rows < 1) return;
        const data = imgData.data;
        const { ground, levels, isDark } = palette;
        const curX = px * cols;
        const curY = py * rows;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            const p = idx * 4;

            // 1. Organic sinusoidal fluid wave
            const wave = sampleWave(c, r, time, DITHER_CONFIG.waveSpeed);

            // 2. Interactive cursor illumination
            let cursorLight = 0;
            if (hasFinePointer) {
              const dx = c - curX;
              const dy = r - curY;
              const distSq = dx * dx + dy * dy;
              if (distSq < DITHER_CONFIG.cursorRadiusSq) {
                cursorLight = (1 - distSq / DITHER_CONFIG.cursorRadiusSq) * 0.40;
              }
            }

            // 3. Blend portrait with active wave ripple and cursor illumination
            const a = portraitAlpha ? portraitAlpha[idx] : 0;
            let Ve = 0;
            let tone = isDark ? wave + cursorLight : (wave + cursorLight) * 0.32;

            if (a > 0.01) {
              // Soft horizontal dissolve on the left border of the portrait
              const leftFade = Math.min(1, Math.max(0, (c - posX) / Math.max(1, fitW * 0.16)));
              // Subtle vertical dissolve only at the bottom edge to blend cleanly into the floor
              const bottomFade = Math.min(1, Math.max(0, (posY + fitH - r) / Math.max(1, fitH * 0.03)));
              Ve = a * leftFade * bottomFade;

              if (isDark) {
                // Wave ripples across face/shirt, and cursor illuminates the photo directly
                const waveOnFace = (wave - 0.18) * DITHER_CONFIG.waveOnPhotoStrength;
                const cursorOnFace = cursorLight * DITHER_CONFIG.cursorOnPhotoStrength;
                const portraitCombined =
                  (portraitDarkTone ? portraitDarkTone[idx] : 0) + waveOnFace + cursorOnFace;
                tone = (wave + cursorLight) * (1 - Ve) + portraitCombined * Ve;
              } else {
                // In light mode: wave ripples ink density, cursor brightens ink
                const waveOnFace = (wave - 0.18) * (DITHER_CONFIG.waveOnPhotoStrength * 0.6);
                const cursorOnFace = -cursorLight * (DITHER_CONFIG.cursorOnPhotoStrength * 0.7);
                const portraitCombined = Math.max(
                  0,
                  (portraitLightInk ? portraitLightInk[idx] : 0) + waveOnFace + cursorOnFace,
                );
                tone = ((wave + cursorLight) * 0.32) * (1 - Ve) + portraitCombined * Ve;
              }
            }

            // 4. 8x8 Bayer matrix + spatial hash noise
            // On the portrait, suppress high-frequency hash noise to preserve crisp facial likeness
            const bayer = BAYER_8X8[r & 7][c & 7] / 64 - 0.5;
            const noise = (coordHash(c, r) - 0.5) * (1 - Ve * 0.70);
            const dither = tone + (bayer * 0.60 + noise * 0.50) * 0.48;

            // 5. 4-level quantization
            let rgb: RgbTuple;
            if (dither > 0.78 && (Ve > 0.15 || isDark)) {
              rgb = levels[3];
            } else if (dither > 0.52) {
              rgb = levels[2];
            } else if (dither > 0.34) {
              rgb = levels[1];
            } else if (dither > 0.18) {
              rgb = levels[0];
            } else {
              rgb = ground;
            }

            data[p] = rgb[0];
            data[p + 1] = rgb[1];
            data[p + 2] = rgb[2];
            data[p + 3] = 255;
          }
        }

        ctx.putImageData(imgData, 0, 0);
      };

      let running = false;

      const stopAnimation = () => {
        if (!running && frame === 0) return;
        cancelAnimationFrame(frame);
        frame = 0;
        running = false;
      };

      const startAnimation = () => {
        if (still || !isVisible) return;
        if (running) return;
        if (cols < 1 || rows < 1) {
          if (!measure()) return;
        }
        cancelAnimationFrame(frame);
        running = true;
        frame = requestAnimationFrame(tick);
      };

      const tick = (time: number) => {
        if (!isVisible || still) {
          running = false;
          frame = 0;
          return;
        }
        if (hasFinePointer) {
          px += (this.pointer.nx() - px) * DITHER_CONFIG.pointerDamping;
          py += (this.pointer.ny() - py) * DITHER_CONFIG.pointerDamping;
        }
        renderFrame(time);
        frame = requestAnimationFrame(tick);
      };

      // Watch for theme changes and immediately re-palette without reload
      effect(
        () => {
          this.theme.mode();
          palette = readPalette();
          if (still || !isVisible) {
            renderFrame(0);
          }
        },
        { injector: this.injector },
      );

      // Load portrait (cutout first, fallback to source)
      image.onload = () => {
        imageLoaded = true;
        rasterizePortrait();
        if (still || !isVisible) {
          renderFrame(0);
        } else {
          startAnimation();
        }
      };
      image.onerror = () => {
        // Fallback to original photo if cutout is missing
        if (!image.src.endsWith('photo%20with%20lighting%20change.png')) {
          image.src = 'photo with lighting change.png';
        } else {
          if (still || !isVisible) {
            renderFrame(0);
          } else {
            startAnimation();
          }
        }
      };
      image.src = 'photo-cutout.png';

      if (measure()) {
        if (still) {
          renderFrame(0);
        } else {
          startAnimation();
        }
      }

      const resizeObserver = new ResizeObserver(() => {
        if (measure()) {
          if (still) {
            renderFrame(0);
          } else if (isVisible) {
            startAnimation();
          }
        }
      });
      resizeObserver.observe(this.host.nativeElement);

      const intersectionObserver = new IntersectionObserver(([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          if (still) {
            renderFrame(0);
          } else {
            startAnimation();
          }
        } else {
          stopAnimation();
        }
      });
      intersectionObserver.observe(this.host.nativeElement);

      destroyRef.onDestroy(() => {
        stopAnimation();
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
      });
    });
  }
}
