import type { Page } from '@playwright/test';

import { SCENES } from '../src/app/content/scenes.content';

export const SCENE_COUNT = SCENES.length;

/** Opens the page and waits for its script to lay it out. */
export async function openPage(page: Page): Promise<void> {
  await page.goto('/');
  await page.waitForSelector('.journey[data-mode]');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
}

/** Scrolls to where a scene's text is fully up and lets the page settle. */
export async function readScene(page: Page, scene: number, at = 0.6): Promise<void> {
  await page.evaluate(
    ([index, share]) => {
      const box = document.getElementById(`scene-${index}`)!.getBoundingClientRect();
      const length = box.height - innerHeight;
      scrollTo({ top: index ? box.top + scrollY + share * length : 0, behavior: 'instant' });
    },
    [scene, at],
  );
  await page.waitForTimeout(1100);
}
