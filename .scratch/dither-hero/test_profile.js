const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:4200/photo-cutout.png');
  
  const details = await page.evaluate(() => {
    const img = document.querySelector('img');
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    
    const midX = Math.floor(c.width / 2);
    const points = [];
    for (let y = 0; y < c.height; y += 40) {
      const idx = (y * c.width + midX) * 4;
      const r = data[idx], g = data[idx+1], b = data[idx+2], a = data[idx+3];
      const lum = (0.2126*r + 0.7152*g + 0.0722*b)/255;
      points.push({ y, relY: +(y / c.height).toFixed(3), a, lum: +lum.toFixed(3), r, g, b });
    }
    return points;
  });
  
  console.log('Center line points:');
  details.filter(p => p.a > 50).forEach(p => {
    console.log(`relY: ${p.relY.toFixed(2)} | y: ${p.y} | lum: ${p.lum.toFixed(2)} | rgb(${p.r},${p.g},${p.b})`);
  });
  await browser.close();
})();
