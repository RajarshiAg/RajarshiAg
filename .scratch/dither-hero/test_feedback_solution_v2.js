const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  await page.goto('http://localhost:4200', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);

  const testConfig = async (name, paletteLevels, faceGamma, faceScale, shirtBase) => {
    await page.evaluate(({ paletteLevels, faceGamma, faceScale, shirtBase }) => {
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
        const pLow = faceLums[Math.floor(faceLums.length * 0.12)] || 0.11;
        const pHigh = faceLums[Math.floor(faceLums.length * 0.90)] || 0.70;
        const span = Math.max(0.12, pHigh - pLow);
        
        const portraitTone = new Float32Array(cols * rows);
        
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const i = r * cols + c;
            if (rawAlpha[i] <= 0.02) continue;
            
            const relY = (r - posY) / fitH;
            const raw = rawLum[i];
            
            const faceNorm = Math.min(1, Math.max(0, (raw - pLow) / span));
            
            // Torso transition: 0 in face (<= 0.50), 1 in torso (>= 0.60)
            const tTorso = Math.min(1, Math.max(0, (relY - 0.50) / 0.10));
            // Dissolve only near the bottom
            const tDissolve = Math.max(0, 1 - Math.pow(Math.max(0, (relY - 0.72) / 0.28), 1.6));
            
            // Face tone: clear eyes and glasses, contoured cheeks, distinct bridge
            const faceTone = Math.pow(faceNorm, faceGamma) * faceScale;
            
            // Shirt tone: clearly visible torso connected to collar, darker tie
            const isTie = raw < 0.45;
            const shirtTone = (isTie ? 0.16 + raw * 0.22 : shirtBase + Math.min(1, raw) * 0.14) * tDissolve;
            
            portraitTone[i] = faceTone * (1 - tTorso) + shirtTone * tTorso;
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
        
        const ground = [14, 14, 14];
        const levels = paletteLevels;
        
        window.__RENDER_FRAME = (time, curNormX, curNormY) => {
          const curC = curNormX * cols;
          const curR = curNormY * rows;
          const imgData = ctx.createImageData(cols, rows);
          const data = imgData.data;
          
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const idx = r * cols + c;
              const p = idx * 4;
              
              const wave = sampleWave(c, r, time);
              const dx = c - curC;
              const dy = r - curR;
              const distSq = dx * dx + dy * dy;
              const cursorLight = distSq < 1200 ? (1 - distSq / 1200) * 0.40 : 0;
              
              const a = rawAlpha[idx];
              let Ve = 0;
              let tone = wave + cursorLight;
              
              if (a > 0.01) {
                const faceCol = c / cols;
                const edgeFactor = Math.min(1, Math.max(0, (faceCol - 0.38) / 0.16));
                Ve = a * edgeFactor;
                
                const waveOnFace = (wave - 0.18) * 0.35;
                const cursorOnFace = cursorLight * 0.50;
                const portraitCombined = portraitTone[idx] + waveOnFace + cursorOnFace;
                
                tone = (wave + cursorLight) * (1 - Ve) + portraitCombined * Ve;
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
        };
        window.__SETUP_DONE = true;
      };
    }, { paletteLevels, faceGamma, faceScale, shirtBase });

    await page.waitForFunction(() => window.__SETUP_DONE === true, null, { timeout: 4000 });

    await page.evaluate(() => window.__RENDER_FRAME(500, 0.1, 0.1));
    await page.screenshot({ path: `/tmp/${name}_resting.png` });
    console.log(`Saved /tmp/${name}_resting.png`);

    await page.evaluate(() => window.__RENDER_FRAME(500, 0.76, 0.35));
    await page.screenshot({ path: `/tmp/${name}_cursor_face.png` });
    console.log(`Saved /tmp/${name}_cursor_face.png`);
  };

  // Dark burnished bronze palette:
  // Level 0: [34, 25, 16] - deep shadow bronze
  // Level 1: [68, 50, 30] - warm bronze midtone
  // Level 2: [116, 84, 48] - rich dark bronze
  // Level 3: [168, 126, 78] - handsome subdued bronze highlight
  const darkBronze = [
    [34, 25, 16],
    [68, 50, 30],
    [116, 84, 48],
    [168, 126, 78]
  ];

  await testConfig('v2_calibrated', darkBronze, 1.15, 0.76, 0.42);

  await browser.close();
})();
