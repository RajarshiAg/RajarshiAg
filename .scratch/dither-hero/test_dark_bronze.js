const { chromium } = require('@playwright/test');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  await page.goto('http://localhost:4200', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);

  const renderExperiment = async (cfg, filename, cursorX, cursorY) => {
    await page.evaluate(({ cfg, cursorX, cursorY }) => {
      const canvas = document.querySelector('app-hero-dither canvas');
      if (!canvas) return;
      
      const highestId = window.requestAnimationFrame(() => {});
      for (let i = 0; i <= highestId; i++) window.cancelAnimationFrame(i);
      
      const ctx = canvas.getContext('2d');
      const w = 1440;
      const h = 900;
      const CELL = 8;
      const cols = Math.max(1, Math.ceil(w / CELL));
      const rows = Math.max(1, Math.ceil(h / CELL));
      canvas.width = cols;
      canvas.height = rows;
      
      const img = new Image();
      img.src = 'photo-cutout.png';
      img.onload = () => {
        const offscreen = document.createElement('canvas');
        offscreen.width = cols;
        offscreen.height = rows;
        const offCtx = offscreen.getContext('2d');
        
        const ratio = img.naturalWidth / img.naturalHeight;
        const isNarrow = cols < 130;
        const fitH = rows * (isNarrow ? 1.05 : 1.14);
        const fitW = fitH * ratio;
        const posX = isNarrow ? (cols - fitW) * 0.5 : cols - fitW * 0.94;
        const posY = rows * 0.01;
        
        offCtx.drawImage(img, posX, posY, fitW, fitH);
        const pxData = offCtx.getImageData(0, 0, cols, rows).data;
        
        const rawLum = new Float32Array(cols * rows);
        const rawAlpha = new Float32Array(cols * rows);
        const faceLums = [];
        
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const i = r * cols + c;
            const p = i * 4;
            const a = pxData[p + 3] / 255;
            rawAlpha[i] = a;
            const lum = (0.2126 * pxData[p] + 0.7152 * pxData[p + 1] + 0.0722 * pxData[p + 2]) / 255;
            rawLum[i] = lum;
            
            const relY = (r - posY) / fitH;
            if (a > 0.1 && relY >= 0.14 && relY <= 0.52) {
              faceLums.push(lum);
            }
          }
        }
        
        faceLums.sort((a, b) => a - b);
        const pLow = faceLums[Math.floor(faceLums.length * 0.08)] || 0.08;
        const pHigh = faceLums[Math.floor(faceLums.length * 0.95)] || 0.76;
        const span = Math.max(0.12, pHigh - pLow);
        
        const portraitTone = new Float32Array(cols * rows);
        
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const i = r * cols + c;
            if (rawAlpha[i] <= 0.02) continue;
            
            const relY = (r - posY) / fitH;
            const raw = rawLum[i];
            
            // Scaled face normalized [0..1]
            const faceNorm = Math.min(1, Math.max(0, (raw - pLow) / span));
            
            // Torso transition: 0 in face (<= 0.52), 1 in torso (>= 0.62)
            const tTorso = Math.min(1, Math.max(0, (relY - 0.52) / 0.10));
            // Torso downward dissolve: only fade near the very bottom
            const tDissolve = Math.max(0, 1 - Math.pow(Math.max(0, (relY - 0.72) / 0.28), 1.6));
            
            // Face tone in dark mode:
            // NOT blown out! Midtones sit around 0.40 - 0.55, highlights around 0.70 - 0.80
            // Hair / glasses sit around 0.02 - 0.12
            const faceVal = Math.pow(faceNorm, 1.4) * 0.72;
            
            // Shirt & torso tone:
            // The shirt MUST connect to the head and be visible!
            // In photo, tie is ~0.25 (dark navy), white shirt is ~0.90+
            // Map tie to ~0.15 (darker than shirt)
            // Map shirt to ~0.45 - 0.55 (clearly visible midtone, matching lower face!)
            const isTie = raw < 0.45;
            const shirtVal = (isTie ? 0.14 + raw * 0.20 : 0.38 + Math.min(1, raw) * 0.16) * tDissolve;
            
            portraitTone[i] = faceVal * (1 - tTorso) + shirtVal * tTorso;
          }
        }
        
        const BAYER_8X8 = [
          [0, 48, 12, 60, 3, 51, 15, 63],
          [32, 16, 44, 28, 35, 19, 47, 31],
          [8, 56, 4, 52, 11, 59, 7, 55],
          [40, 24, 36, 20, 43, 27, 39, 23],
          [2, 50, 14, 62, 1, 49, 13, 61],
          [34, 18, 46, 30, 33, 17, 45, 29],
          [10, 58, 6, 54, 9, 57, 5, 53],
          [42, 26, 38, 22, 41, 25, 37, 21],
        ];
        
        function coordHash(c, r) {
          let h = (c * 374761393 + r * 668265263) | 0;
          h = Math.imul(h ^ (h >>> 13), 1274126177);
          return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
        }
        
        function sampleWave(c, r, time) {
          const q = time * 0.0005;
          const ie = c + 6 * Math.sin(r * 0.08 + q * 0.6);
          const de = r + 6 * Math.cos(c * 0.09 - q * 0.5);
          const pe = Math.sin(ie * 0.09 + q * 0.9) + Math.sin(de * 0.11 - q * 0.7) + Math.sin((ie + de) * 0.06 + q * 0.5);
          return (pe / 3) * 0.5 + 0.12;
        }
        
        // DARKER BRONZE PALETTE
        // Ground is #0e0e0e [14, 14, 14]
        // Level 0: deep muted bronze
        // Level 1: warm medium bronze
        // Level 2: deep bronze accent
        // Level 3: subdued bronze highlight (NOT bright white/cream!)
        const ground = [14, 14, 14];
        const levels = cfg.levels;
        
        const curC = (cursorX ?? 0.75) * cols;
        const curR = (cursorY ?? 0.35) * rows;
        
        const imgData = ctx.createImageData(cols, rows);
        const data = imgData.data;
        
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            const p = idx * 4;
            
            // 1. Organic wave
            const wave = sampleWave(c, r, cfg.time ?? 500);
            
            // 2. Cursor illumination
            const dx = c - curC;
            const dy = r - curR;
            const distSq = dx * dx + dy * dy;
            const cursorLight = distSq < 1100 ? (1 - distSq / 1100) * 0.38 : 0;
            
            const a = rawAlpha[idx];
            let Ve = 0;
            let tone = wave + cursorLight;
            
            if (a > 0.01) {
              const faceCol = c / cols;
              const edgeFactor = Math.min(1, Math.max(0, (faceCol - 0.38) / 0.16));
              Ve = a * edgeFactor;
              
              // Wave & cursor rippling THROUGH the portrait:
              // The portrait structure modulates the wave + cursor, so waves wash over the face
              // and cursor lights up the face when hovering over it!
              const portraitWithField = portraitTone[idx] * 0.70 + (wave * 0.25 + cursorLight * 0.40);
              tone = (wave + cursorLight) * (1 - Ve) + portraitWithField * Ve;
            }
            
            const bayer = BAYER_8X8[r & 7][c & 7] / 64 - 0.5;
            const noise = coordHash(c, r) - 0.5;
            const dither = tone + (bayer * 0.60 + noise * 0.50) * 0.48;
            
            let rgb;
            if (dither > 0.78 && Ve > 0.15) rgb = levels[3];
            else if (dither > 0.52) rgb = levels[2];
            else if (dither > 0.34) rgb = levels[1];
            else if (dither > 0.18) rgb = levels[0];
            else rgb = ground;
            
            data[p] = rgb[0];
            data[p + 1] = rgb[1];
            data[p + 2] = rgb[2];
            data[p + 3] = 255;
          }
        }
        
        ctx.putImageData(imgData, 0, 0);
        window.__EXP_DONE = true;
      };
    }, { cfg, cursorX, cursorY });

    await page.waitForFunction(() => window.__EXP_DONE === true, null, { timeout: 4000 });
    await page.evaluate(() => { window.__EXP_DONE = false; });
    await page.screenshot({ path: filename });
    console.log(`Saved ${filename}`);
  };

  // Experiment 1: Darker Bronze palette (toned down highlights, rich bronze)
  // Palette:
  // Level 0: [35, 27, 18] - deep dark bronze
  // Level 1: [70, 52, 32] - warm earthy bronze
  // Level 2: [128, 96, 56] - rich antique bronze
  // Level 3: [180, 142, 92] - refined muted bronze highlight (NOT bright cream 237!)
  const darkBronze1 = {
    levels: [
      [35, 27, 18],
      [72, 54, 34],
      [128, 96, 58],
      [180, 142, 92]
    ],
    time: 500
  };

  // Test with cursor at (0.75, 0.35) which is right on the face
  await renderExperiment(darkBronze1, '/tmp/exp_cursor_on_face.png', 0.75, 0.35);

  // Test with cursor away (0.1, 0.1) to see resting state with wave hitting face
  await renderExperiment(darkBronze1, '/tmp/exp_cursor_away.png', 0.1, 0.1);

  await browser.close();
})();
