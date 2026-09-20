const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:4200/photo-cutout.png');
  
  const stats = await page.evaluate(() => {
    const img = document.querySelector('img');
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    
    const faceLums = [];
    const shirtLums = [];
    
    for (let y = 0; y < c.height; y += 2) {
      for (let x = 0; x < c.width; x += 2) {
        const idx = (y * c.width + x) * 4;
        const a = data[idx + 3] / 255;
        if (a > 0.1) {
          const lum = (0.2126 * data[idx] + 0.7152 * data[idx+1] + 0.0722 * data[idx+2]) / 255;
          const relY = y / c.height;
          if (relY >= 0.12 && relY <= 0.58) {
            faceLums.push(lum);
          } else if (relY > 0.58) {
            shirtLums.push(lum);
          }
        }
      }
    }
    
    faceLums.sort((a, b) => a - b);
    shirtLums.sort((a, b) => a - b);
    
    const pct = (arr, p) => arr[Math.floor(arr.length * p)];
    
    return {
      faceCount: faceLums.length,
      shirtCount: shirtLums.length,
      face: {
        p05: pct(faceLums, 0.05),
        p15: pct(faceLums, 0.15),
        p25: pct(faceLums, 0.25),
        p50: pct(faceLums, 0.50),
        p75: pct(faceLums, 0.75),
        p90: pct(faceLums, 0.90),
        p98: pct(faceLums, 0.98),
      },
      shirt: {
        p05: pct(shirtLums, 0.05),
        p25: pct(shirtLums, 0.25),
        p50: pct(shirtLums, 0.50),
        p75: pct(shirtLums, 0.75),
        p95: pct(shirtLums, 0.95),
      }
    };
  });
  
  console.log('Stats:', stats);
  await browser.close();
})();
