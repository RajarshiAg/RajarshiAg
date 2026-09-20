const { chromium } = require('@playwright/test');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  await page.goto('http://localhost:4200', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);

  const renderPerfect = async (isLight, filename) => {
    await page.evaluate(({ isLight }) => {
      const canvas = document.querySelector('app-hero-dither canvas');
      if (!canvas) return;
      
      const highestId = window.requestAnimationFrame(() => {});
      for (let i = 0; i <= highestId; i++) {
        window.cancelAnimationFrame(i);
      }
      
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
            // Face sample range
            if (a > 0.1 && relY >= 0.14 && relY <= 0.52) {
              faceLums.push(lum);
            }
          }
        }
        
        faceLums.sort((a, b) => a - b);
        const pLow = faceLums[Math.floor(faceLums.length * 0.12)] || 0.10;
        const pHigh = faceLums[Math.floor(faceLums.length * 0.92)] || 0.72;
        const span = Math.max(0.10, pHigh - pLow);
        
        // Compute portrait luminance buffer
        // darkTone: [0, 1] where 1 = highlight cream/bronze, 0 = dark ground
        // lightInk: [0, 1] where 1 = dark ink (#0e0e0e), 0 = clean parchment ground (#e1d9c1)
        const darkTone = new Float32Array(cols * rows);
        const lightInk = new Float32Array(cols * rows);
        
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const i = r * cols + c;
            if (rawAlpha[i] <= 0.02) continue;
            
            const relY = (r - posY) / fitH;
            const raw = rawLum[i];
            
            // Normalized face value [0..1]
            const faceNorm = Math.min(1, Math.max(0, (raw - pLow) / span));
            
            // Torso transition factor: 0 in face (relY <= 0.50), 1 in torso (relY >= 0.60)
            const tTorso = Math.min(1, Math.max(0, (relY - 0.50) / 0.10));
            // Torso downward dissolve fade: 1 at collar, 0 at bottom
            const tDissolve = Math.max(0, 1 - Math.pow(Math.max(0, (relY - 0.62) / 0.38), 1.3));
            
            // --- Dark Mode Tone ---
            // Face: sculpted curve. Highlights peak at 0.95, midtones at 0.50-0.65, hair at 0.05
            const faceDark = Math.pow(faceNorm, 1.1) * 0.92;
            
            // Torso: white shirt muted to ~0.34 (Level 1 bronze), tie to ~0.10 (dark)
            const shirtRaw = Math.min(1, raw);
            const torsoDark = (0.08 + shirtRaw * 0.28) * tDissolve;
            
            // Smoothly blend face into torso
            darkTone[i] = faceDark * (1 - tTorso) + torsoDark * tTorso;
            
            // --- Light Mode Ink ---
            // Face: hair/glasses/shadows = heavy ink (~0.90), highlights = light parchment (~0.05)
            const faceInk = Math.pow(1 - faceNorm, 1.05) * 0.95;
            
            // Torso: white shirt = subtle ink (~0.12), tie (low raw) = heavy ink (~0.85)
            const torsoInk = (1 - Math.min(1, raw * 1.05)) * 0.90 * tDissolve;
            
            lightInk[i] = faceInk * (1 - tTorso) + torsoInk * tTorso;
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
        
        let ground, levels;
        if (!isLight) {
          ground = [14, 14, 14];
          levels = [
            [42, 34, 24],   // Level 0: deep subtle bronze
            [88, 66, 40],   // Level 1: warm bronze midtone
            [175, 134, 82], // Level 2: vibrant golden bronze
            [237, 231, 214] // Level 3: highlight cream parchment
          ];
        } else {
          ground = [225, 217, 193]; // #e1d9c1 parchment
          levels = [
            [205, 194, 168], // Level 0: subtle warm tint
            [165, 145, 110], // Level 1: mid bronze tint
            [116, 80, 38],   // Level 2: deep bronze accent
            [14, 14, 14]     // Level 3: dark ink
          ];
        }
        
        const imgData = ctx.createImageData(cols, rows);
        const data = imgData.data;
        
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            const p = idx * 4;
            const wave = sampleWave(c, r, 500);
            
            const a = rawAlpha[idx];
            let Ve = 0;
            let tone = wave;
            
            if (a > 0.01) {
              const faceCol = c / cols;
              // Soft horizontal dissolve on the left border of the portrait
              const edgeFactor = Math.min(1, Math.max(0, (faceCol - 0.38) / 0.16));
              Ve = a * edgeFactor;
              
              if (!isLight) {
                // Dark mode
                tone = wave * (1 - Ve) + darkTone[idx] * Ve;
              } else {
                // Light mode
                tone = (wave * 0.32) * (1 - Ve) + lightInk[idx] * Ve;
              }
            } else if (isLight) {
              tone = wave * 0.32;
            }
            
            const bayer = BAYER_8X8[r & 7][c & 7] / 64 - 0.5;
            const noise = coordHash(c, r) - 0.5;
            const dither = tone + (bayer * 0.60 + noise * 0.50) * 0.48;
            
            let rgb;
            if (dither > 0.78 && (Ve > 0.15 || !isLight)) rgb = levels[3];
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
        window.__TEST_DONE = true;
      };
    }, { isLight });
    
    await page.waitForFunction(() => window.__TEST_DONE === true, null, { timeout: 4000 });
    await page.evaluate(() => { window.__TEST_DONE = false; });
    await page.screenshot({ path: filename });
    console.log(`Saved ${filename}`);
  };

  await renderPerfect(false, '/tmp/perfect_dark.png');
  
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await page.waitForTimeout(300);
  await renderPerfect(true, '/tmp/perfect_light.png');

  await browser.close();
})();
