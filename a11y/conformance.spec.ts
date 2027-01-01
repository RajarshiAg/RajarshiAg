import { expect, test } from '@playwright/test';

import { PAGES, openPage, readScene } from './page';

/** The part of WCAG 2.2 AA that axe cannot reach. */

for (const { path, scenes } of PAGES)
  test.describe(path, () => {
    test('every link is reached by keyboard, shows focus and is on screen', async ({ page }) => {
      test.setTimeout(60_000);
      await openPage(page, path);
      const total = await page.locator('a:visible, button:visible').count();
      const seen: string[] = [];
      for (let i = 0; i < total; i++) {
        await page.keyboard.press('Tab');
        await page.waitForTimeout(1300);
        const stop = await page.evaluate(() => {
          const element = document.activeElement as HTMLElement;
          const box = element.getBoundingClientRect();
          let opacity = 1;
          for (let at: Element | null = element; at; at = at.parentElement)
            opacity *= Number(getComputedStyle(at).opacity);
          return {
            name: element.getAttribute('aria-label') ?? element.textContent!.trim(),
            ring: getComputedStyle(element).outlineStyle !== 'none',
            shown: opacity > 0.9 && box.top >= 0 && box.bottom <= innerHeight,
          };
        });
        seen.push(stop.name);
        expect(stop, stop.name).toMatchObject({ ring: true, shown: true });
      }
      expect(new Set(seen).size).toBe(total);
    });

    test('the phone menu works by keyboard', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await openPage(page, path);
      const menu = page.getByRole('button', { name: 'Menu' });
      await menu.press('Enter');
      await expect(page.locator('.panel a').first()).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(menu).toBeFocused();
    });

    test('reduced motion cuts between still scenes', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openPage(page, path);
      await readScene(page, scenes.length - 3);
      const picture = () => page.locator('canvas').screenshot();
      const first = await picture();
      await page.waitForTimeout(400);
      expect((await picture()).equals(first)).toBe(true);
      await expect(page.locator(`#scene-${scenes.length - 3} h2`)).toBeVisible();
      const running = await page.evaluate(() => document.getAnimations().length);
      expect(running).toBe(0);
    });

    test('without script the page reads as a document', async ({ browser }) => {
      const context = await browser.newContext({
        javaScriptEnabled: false,
        viewport: { width: 390, height: 844 },
      });
      const page = await context.newPage();
      await page.goto(path);
      for (const [i, scene] of scenes.entries()) {
        const heading = page.locator(`#scene-${i}`).locator('h1, h2, h3');
        await expect(heading.first()).toBeVisible();
        const headings = await heading.allTextContents();
        expect(headings.map((text) => text.replace(/\s+/g, ' ').trim())).toContain(scene.headline);
      }
      const boxes = await page.evaluate(() =>
        [...document.querySelectorAll('.links, .column')].map((element) => {
          const { top, bottom } = element.getBoundingClientRect();
          return { top, bottom };
        }),
      );
      for (let i = 1; i < boxes.length; i++)
        expect(boxes[i].top, `block ${i}`).toBeGreaterThanOrEqual(boxes[i - 1].bottom);
      await context.close();
    });

    for (const width of [320, 390, 810, 1440]) {
      test(`nothing runs off the side at ${width} wide`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await openPage(page, path);
        const wide = await page.evaluate(() =>
          [...document.querySelectorAll('h1, h2, h3, p, dt, dd, a, button')]
            .filter((element) => {
              const box = element.getBoundingClientRect();
              return box.width > 0 && (box.left < 0 || box.right > innerWidth + 0.5);
            })
            .map((element) => element.textContent),
        );
        expect(wide).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      });
    }

    test('text enlarged to 200% is all still there', async ({ page }) => {
      await openPage(page, path);
      await page.addStyleTag({ content: 'html { font-size: 200%; }' });
      await page.waitForTimeout(800);
      const clipped = await page.evaluate(
        () =>
          [...document.querySelectorAll('.column')].filter((column) => {
            const pin = column.closest('.pin')!;
            return column.getBoundingClientRect().height > pin.getBoundingClientRect().height + 1;
          }).length,
      );
      expect(clipped).toBe(0);
    });

    test('targets are at least 44px on a phone', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await openPage(page, path);
      await readScene(page, scenes.length - 1);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('a, button')]
          .filter((element) => element.offsetWidth > 0)
          .filter((element) => {
            const after = getComputedStyle(element, '::after');
            const tall = Math.max(element.offsetHeight, parseFloat(after.height) || 0);
            const wide = Math.max(element.offsetWidth, parseFloat(after.width) || 0);
            return tall < 43.5 || wide < 43.5;
          })
          .map((element) => element.textContent),
      );
      expect(small).toEqual([]);
    });
  });
