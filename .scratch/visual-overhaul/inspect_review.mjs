import { chromium } from '@playwright/test';
import { spawn } from 'child_process';
import { mkdirSync } from 'fs';

mkdirSync('.scratch/review_screens', { recursive: true });

const server = spawn('node', ['dist/RajarshiAg/server/server.mjs'], {
  stdio: 'inherit',
  env: { ...process.env, PORT: '4000' }
});

// Wait for server to spin up
await new Promise(resolve => setTimeout(resolve, 2000));

const browser = await chromium.launch({
  executablePath: process.env.A11Y_CHROMIUM || '/home/ra/.cache/ms-playwright/chromium-1217/chrome-linux64/chrome',
  headless: true
});

const page = await browser.newPage({
  viewport: { width: 1440, height: 900 }
});

console.log('Navigating to http://localhost:4000 ...');

await page.goto('http://localhost:4000', { waitUntil: 'commit' });

// Frame 0: immediate paint — should be loader curtain, NO hero flash!
await page.screenshot({ path: '.scratch/review_screens/01_frame0_loader.png' });

// 500ms: loader in progress
await page.waitForTimeout(500);
await page.screenshot({ path: '.scratch/review_screens/02_500ms_loader.png' });

// 1500ms: loader near 75%
await page.waitForTimeout(1000);
await page.screenshot({ path: '.scratch/review_screens/03_1500ms_loader.png' });

// 2500ms: loader finishes, curtain sweeping up, hero revealing
await page.waitForTimeout(1000);
await page.screenshot({ path: '.scratch/review_screens/04_2500ms_reveal.png' });

// 3500ms: fully settled page with centerpiece and name in place
await page.waitForTimeout(1000);
await page.screenshot({ path: '.scratch/review_screens/05_3500ms_hero_settled.png' });

// Theme button inspection: Dark mode vs Light mode
const themeBtn = page.locator('button.fixed-theme');
const boxDark = await themeBtn.boundingBox();
const textDark = await themeBtn.innerText();
console.log('DARK mode text:', textDark, 'Box:', boxDark);

await themeBtn.click();
await page.waitForTimeout(400);
const boxLight = await themeBtn.boundingBox();
const textLight = await themeBtn.innerText();
console.log('LIGHT mode text:', textLight, 'Box:', boxLight);
await page.screenshot({ path: '.scratch/review_screens/06_light_theme.png' });

// Click again to return to dark
await themeBtn.click();
await page.waitForTimeout(400);
const boxDark2 = await themeBtn.boundingBox();
const textDark2 = await themeBtn.innerText();
console.log('DARK mode returned text:', textDark2, 'Box:', boxDark2);

// Scroll down to observe timeline zoom-in animations on cards
console.log('Scrubbing scroll timeline...');
await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' }));
await page.waitForTimeout(500);
await page.screenshot({ path: '.scratch/review_screens/07_scroll_700_creed.png' });

await page.evaluate(() => window.scrollTo({ top: 1600, behavior: 'instant' }));
await page.waitForTimeout(500);
await page.screenshot({ path: '.scratch/review_screens/08_scroll_1600_reel_cards.png' });

await page.evaluate(() => window.scrollTo({ top: 2600, behavior: 'instant' }));
await page.waitForTimeout(500);
await page.screenshot({ path: '.scratch/review_screens/09_scroll_2600_impact.png' });

await browser.close();
server.kill();
console.log('Inspection completed!');
process.exit(0);
