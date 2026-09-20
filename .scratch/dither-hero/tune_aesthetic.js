const { chromium } = require('@playwright/test');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  await page.goto('http://localhost:4200', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);

  const testConfig = async (cfg, filenameDark, filenameLight) => {
    // 1. Dark mode
    await page.evaluate((config) => {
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
        const pLow = faceLums[Math.floor(faceLums.length * 0.10)] || 0.10;
        const pHigh = faceLums[Math.floor(faceLums.length * 0.94)] || 0.74;
        const span = Math.max(0.10, pHigh - pLow);
        
        const darkTone = new Float32Array(cols * rows);
        const lightTone = new Float32Array(cols * rows);
        
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const i = r * cols + c;
            if (rawAlpha[i] <= 0.02) continue;
            
            const relY = (r - posY) / fitH;
            const raw = rawLum[i];
            
            // Normalized face luminance [0, 1]
            const faceNorm = Math.min(1, Math.max(0, (raw - pLow) / span));
            
            // Torso transition (0 = face, 1 = torso)
            const tTorso = Math.min(1, Math.max(0, (relY - 0.50) / 0.10));
            // Torso downward dissolve
            const tDissolve = Math.max(0, 1 - Math.pow(Math.max(0, (relY - 0.60) / 0.40), 1.3));
            
            // --- DARK MODE ---
            // High contrast S-curve for face so cheeks are rich bronze (0.45-0.65) and only specular/bridge hits > 0.80
            const faceDark = Math.pow(faceNorm, config.faceDarkExp) * config.faceDarkScale;
            
            // Torso: white shirt is muted bronze midtone (~0.32), tie is dark (~0.08)
            const torsoDark = (0.06 + Math.min(1, raw) * config.shirtDarkScale) * tDissolve;
            darkTone[i] = faceDark * (1 - tTorso) + torsoDark * tTorso;
            
            // --- LIGHT MODE ---
            // In light mode:
            // Hair, glasses, pupils (faceNorm < 0.2) -> heavy ink (0.80 - 1.0)
            // Skin shadows, nostrils, mouth, chin outline (0.2 < faceNorm < 0.5) -> bronze ink (0.45 - 0.75)
            // Skin midtones (0.5 < faceNorm < 0.75) -> warm stippling (0.20 - 0.40)
            // Highlights (faceNorm > 0.75) -> parchment (0.0 - 0.15)
            const faceInk = Math.pow(1 - faceNorm, config.faceLightExp) * config.faceLightScale;
            
            // Torso in light mode: tie is dark ink, shirt has subtle collar tone
            const isTie = raw < 0.45;
            const torsoInk = (isTie ? (1 - raw * 1.4) * 0.88 : (1 - raw) * 0.65 + 0.08) * tDissolve;
            lightTone[i] = faceInk * (1 - tTorso) + torsoInk * tTorso;
          }
        }
        
        window.__TEST_BUFFERS = {
          cols, rows, darkTone, lightTone, rawAlpha, posY, fitH,
          BAYER_8X8: [
            [0, 48, 12, 60, 3, 51, 15, 63],
            [32, 16, 44, 28, 35, 19, 47, 31],
            [8, 56, 4, 52, 11, 59, 7, 55],
            [40, 24, 36, 20, 43, 27, 39, 23],
            [2, 50, 14, 62, 1, 49, 13, 61],
            [34, 18, 46, 30, 33, 17, 45, 29],
            [10, 58, 6, 54, 9, 57, 5, 53],
            [42, 26, 38, 22, 41, 25, 37, 21],
          ]
        };
        window.__TEST_READY = true;
      };
    }, cfg);

    await page.waitForFunction(() => window.__TEST_READY === true, null, { timeout: 4000 });

    // Render Dark
    await page.evaluate(() => {
      const { cols, rows, darkTone, rawAlpha, BAYER_8X8 } = window.__TEST_BUFFERS;
      const canvas = document.querySelector('app-hero-dither canvas');
      const ctx = canvas.getContext('2d');
      const imgData = ctx.createImageData(cols, rows);
      const data = imgData.data;
      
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
      
      const ground = [14, 14, 14];
      const levels = [
        [42, 34, 24],   // Level 0: deep bronze
        [90, 68, 42],   // Level 1: warm bronze midtone
        [178, 136, 84], // Level 2: vibrant golden bronze
        [237, 231, 214] // Level 3: highlight cream
      ];
      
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
            const edgeFactor = Math.min(1, Math.max(0, (faceCol - 0.38) / 0.16));
            Ve = a * edgeFactor;
            tone = wave * (1 - Ve) + darkTone[idx] * Ve;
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
    });
    
    await page.screenshot({ path: filenameDark });
    console.log(`Saved ${filenameDark}`);

    // Set Theme Light & Render Light
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'light');
      const { cols, rows, lightTone, rawAlpha, BAYER_8X8 } = window.__TEST_BUFFERS;
      const canvas = document.querySelector('app-hero-dither canvas');
      const ctx = canvas.getContext('2d');
      const imgData = ctx.createImageData(cols, rows);
      const data = imgData.data;
      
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
      
      const ground = [225, 217, 193]; // #e1d9c1 parchment
      const levels = [
        [205, 194, 168], // Level 0: subtle warm tint
        [165, 145, 110], // Level 1: mid bronze tint
        [116, 80, 38],   // Level 2: deep bronze accent
        [14, 14, 14]     // Level 3: dark ink
      ];
      
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const p = idx * 4;
          const wave = sampleWave(c, r, 500);
          const a = rawAlpha[idx];
          let Ve = 0;
          let tone = wave * 0.32;
          
          if (a > 0.01) {
            const faceCol = c / cols;
            const edgeFactor = Math.min(1, Math.max(0, (faceCol - 0.38) / 0.16));
            Ve = a * edgeFactor;
            tone = (wave * 0.32) * (1 - Ve) + lightTone[idx] * Ve;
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
    });
    
    await page.waitForTimeout(200);
    await page.screenshot({ path: filenameLight });
    console.log(`Saved ${filenameLight}`);
    
    // Reset to dark
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
      window.__TEST_READY = false;
    });
  };

  // Test subtle tuning
  await testConfig({
    faceDarkExp: 1.25,
    faceDarkScale: 0.88,
    shirtDarkScale: 0.24,
    faceLightExp: 1.0,
    faceLightScale: 0.96
  }, '/tmp/tune_dark.png', '/tmp/tune_light.png');

  await browser.close();
})();
