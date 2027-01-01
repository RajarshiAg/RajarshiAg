import type { Page } from '@playwright/test';

import { FULL_STORY_PAGE } from '../src/app/content/full-story-page.content';
import { LANDING_PAGE } from '../src/app/content/landing-page.content';

export const PAGES = [LANDING_PAGE, FULL_STORY_PAGE];

/** Opens the page and waits for its script to lay it out. */
export async function openPage(page: Page, path: string): Promise<void> {
  await page.goto(path);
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
