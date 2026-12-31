import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { SCENE_COUNT, openPage, readScene } from './page';

/** CLAUDE.md: the page must pass all axe checks and WCAG 2.2 AA. */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

async function violations(page: Page): Promise<string[]> {
  const result = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`);
}

for (const size of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`every scene is clean at ${size.width} wide`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize(size);
    await openPage(page);
    // A scene that is not showing is transparent, which axe skips, so scan each in turn.
    for (let scene = 0; scene < SCENE_COUNT; scene++) {
      await readScene(page, scene);
      expect(await violations(page), `scene ${scene}`).toEqual([]);
    }
  });
}

test('the open phone menu is clean', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openPage(page);
  await page.getByRole('button', { name: 'Menu' }).click();
  expect(await violations(page)).toEqual([]);
});

test('the plain page, for enlarged text and short windows, is clean', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 360 });
  await openPage(page);
  await expect(page.locator('.journey')).toHaveAttribute('data-mode', 'flow');
  expect(await violations(page)).toEqual([]);
});
