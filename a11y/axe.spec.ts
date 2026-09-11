import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { FACES, wearFace } from './theme';

/**
 * CLAUDE.md: "It MUST pass all AXE checks" and WCAG 2.2 AA. `palette.spec.ts`
 * covers contrast ratios and nothing else — no roles, names, focus order,
 * landmarks or headings. This is the rest of the automated half.
 *
 * Scanned once per face with the reel at rest, then once per episode opened and
 * skipped: a collapsed episode body is `visibility: hidden`, which axe skips, so
 * a single pass would silently miss most of the page's text.
 */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

const scan = (page: Page) => new AxeBuilder({ page }).withTags(TAGS).analyze();

for (const face of FACES) {
  test.describe(face.name, () => {
    test.beforeEach(async ({ page }) => {
      await wearFace(page, face);
      await page.goto('/');
      await page.waitForSelector('.ep');
    });

    test('the page at rest has no violations', async ({ page }) => {
      const { violations } = await scan(page);
      expect(violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });

    /**
     * Reduced motion here is not a separate face under test — it is what makes
     * the test deterministic. With smooth scrolling live the page never stops
     * moving, so a click can never satisfy Playwright's "stable" precondition.
     * Nothing axe measures changes: reduced motion gates movement, not colour,
     * roles, names or structure.
     *
     * It also opens every episode outright (`/impeccable animate`), so nothing
     * here presses a head to reveal a body — pressing one now closes it.
     */
    test('no episode hides a violation behind its collapsed body', async ({ page }) => {
      test.slow();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.reload();
      await page.waitForSelector('.ep');

      const cards = page.locator('.ep');
      const found: string[] = [];

      for (let i = 0; i < (await cards.count()); i++) {
        const card = cards.nth(i);
        await expect(card).toHaveAttribute('data-open', 'true');
        await card.locator('.skip').click();
        await expect(card).toHaveAttribute('data-skipped', 'true');

        const { violations } = await scan(page);
        found.push(...violations.map((v) => `episode ${i + 1} — ${v.id}: ${v.nodes.length}`));
      }

      expect(found).toEqual([]);
    });
  });
}
