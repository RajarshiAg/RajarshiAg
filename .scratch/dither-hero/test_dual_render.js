const { chromium } = require('@playwright/test');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  await page.goto('http://localhost:4200', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);

  // We test on the live page by injecting our new dither rendering function
  const renderTest = async (isLight, filename, cell) => {
    await page.evaluate(({ isLight, cell }) => {
      const canvas = document.querySelector('app-hero-dither canvas');
      if (!canvas) return;
      
      // Stop the existing animation frame loop if any
      const highestId = window.requestAnimationFrame(() => {});
      for (let i = 0; i <= highestId; i++) {
        window.cancelAnimationFrame(i);
      }
      
      const ctx = canvas.getContext('2d');
      const w = 1440;
      const h = 900;
      
      const CELL = cell;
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
            if (a > 0.05 && relY >= 0.12 && relY <= 0.54) {
              faceLums.push(lum);
            }
          }
        }
        
        faceLums.sort((a, b) => a - b);
        const pLow = faceLums[Math.floor(faceLums.length * 0.15)] || 0.12;
        const pHigh = faceLums[Math.floor(faceLums.length * 0.90)] || 0.70;
        const span = Math.max(0.10, pHigh - pLow);
        
        // Compute portrait luminance buffer
        const portraitLum = new Float32Array(cols * rows);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const i = r * cols + c;
            if (rawAlpha[i] <= 0.02) continue;
            
            const relY = (r - posY) / fitH;
            const raw = rawLum[i];
            
            if (relY <= 0.54) {
              // Face / Head region: full dynamic range
              const n = (raw - pLow) / span;
              portraitLum[i] = Math.pow(Math.min(1, Math.max(0, n)), 0.85);
            } else {
              // Torso / shirt region:
              // Fade out downwards
              const torsoRel = Math.max(0, (relY - 0.54) / 0.46); // 0 at neck, 1 at bottom
              const fade = Math.max(0, 1 - Math.pow(torsoRel, 1.4));
              
              // Map raw to subdued midtone:
              // Dark tie (raw ~0.3) -> ~0.15
              // White shirt (raw ~0.95) -> ~0.40
              const shirtLum = 0.12 + Math.min(0.28, raw * 0.32);
              portraitLum[i] = shirtLum * fade;
            }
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
            [40, 33, 24],
            [80, 62, 38],
            [175, 135, 84],
            [237, 231, 214]
          ];
        } else {
          ground = [225, 217, 193]; // #e1d9c1
          levels = [
            [205, 194, 168],
            [165, 145, 110],
            [116, 80, 38],
            [14, 14, 14]
          ];
        }
        
        const imgData = ctx.createImageData(cols, rows);
        const data = imgData.data;
        
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            const p = idx * 4;
            let wave = sampleWave(c, r, 500);
            
            const a = rawAlpha[idx];
            let Ve = 0;
            let tone = wave;
            
            if (a > 0.01) {
              const faceCol = c / cols;
              const edgeFactor = Math.min(1, Math.max(0, (faceCol - 0.38) / 0.16));
              Ve = a * edgeFactor;
              
              if (!isLight) {
                // Dark mode: wave blends with bright portrait
                tone = wave * (1 - Ve) + portraitLum[idx] * Ve;
              } else {
                // Light mode: portrait shadow becomes dark ink
                const relY = (r - posY) / fitH;
                let ink;
                if (relY <= 0.54) {
                  // Face: shadows = ink, highlights = parchment
                  ink = 1 - portraitLum[idx];
                } else {
                  // Shirt: white shirt stays parchment, tie is dark ink
                  const raw = rawLum[idx];
                  const torsoRel = Math.max(0, (relY - 0.54) / 0.46);
                  const fade = Math.max(0, 1 - Math.pow(torsoRel, 1.4));
                  // If raw is high (shirt), ink is low (~0.15). If raw is low (tie), ink is high (~0.75)
                  ink = (1 - Math.min(1, raw * 1.05)) * 0.85 * fade;
                }
                tone = (wave * 0.35) * (1 - Ve) + ink * Ve;
              }
            } else if (isLight) {
              tone = wave * 0.35;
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
    }, { isLight, cell });
    
    await page.waitForFunction(() => window.__TEST_DONE === true, null, { timeout: 4000 });
    // Reset flag
    await page.evaluate(() => { window.__TEST_DONE = false; });
    await page.screenshot({ path: filename });
    console.log(`Saved ${filename}`);
  };

  // Test cell = 8
  await renderTest(false, '/tmp/test_cell8_dark.png', 8);
  
  // Set theme to light
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  });
  await page.waitForTimeout(300);
  await renderTest(true, '/tmp/test_cell8_light.png', 8);

  // Test cell = 9
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  });
  await page.waitForTimeout(300);
  await renderTest(false, '/tmp/test_cell9_dark.png', 9);

  await browser.close();
})();
