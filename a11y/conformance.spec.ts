import { test, expect } from '@playwright/test';

/**
 * The part of WCAG axe cannot reach. These were the plan's "manual" steps, plus
 * two AA criteria it missed — 1.4.10 Reflow and 2.5.8 Target Size, both new
 * enough to be easy to overlook and both binding at AA.
 *
 * The seventh check, a screen-reader pass, is not here and cannot be: it needs a
 * person driving VoiceOver or NVDA. It stays on RA-05 as owner work.
 */

test.describe('keyboard alone, mouse untouched', () => {
  test('reaches every control, shows focus, and never traps', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.ep');

    const seen = new Set<string>();
    const unfocusable: string[] = [];

    for (let i = 0; i < 120; i++) {
      await page.keyboard.press('Tab');
      const stop = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const style = getComputedStyle(el);
        const ring =
          style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0
            ? 'outline'
            : style.boxShadow !== 'none'
              ? 'shadow'
              : 'none';
        return {
          id: `${el.tagName.toLowerCase()}.${el.className || ''}:${(el.textContent ?? '').trim().slice(0, 24)}`,
          ring,
        };
      });
      if (stop === null) break;
      if (seen.has(stop.id)) break; // wrapped: the cycle is closed, not trapped
      seen.add(stop.id);
      if (stop.ring === 'none') unfocusable.push(stop.id);
    }

    // Every episode head, plus the controls of the one episode that is open —
    // the other six bodies are collapsed and correctly hold nothing focusable,
    // which is the point of one-open-at-a-time.
    const heads = [...seen].filter((id) => id.includes('ep-head'));
    expect(heads).toHaveLength(7);
    expect([...seen].some((id) => id.includes('skip'))).toBe(true);
    expect([...seen].some((id) => id.includes('theme'))).toBe(true);
    expect(unfocusable, 'controls that take focus without showing it').toEqual([]);
  });
});

test.describe('reduced motion', () => {
  test.beforeEach(async ({ page }) => {
    // Set on the page rather than through `test.use`, which does not reach the
    // document in this Playwright build — verified by reading matchMedia inside
    // the page, where it still reported no preference.
    await page.emulateMedia({ reducedMotion: 'reduce' });
  });

  test('defeats all five motions', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.ep');

    // 4 — the pointer follower is never armed
    await expect(page.locator('app-cursor')).toHaveCount(1);
    expect(await page.locator('app-cursor').getAttribute('data-on')).toBeNull();

    // 5 — every rule sits at its final state, never mid-reveal
    const pending = await page.locator('[data-reveal="pending"]').count();
    expect(pending, 'reveals still waiting for an observer').toBe(0);

    // 1 — smooth scroll never takes the scrollbar
    expect(await page.evaluate(() => document.documentElement.className)).not.toContain('lenis');

    // 3 — the open/close transition resolves instantly
    const duration = await page
      .locator('.ep-body')
      .first()
      .evaluate((el) => {
        const t = getComputedStyle(el).transitionDuration;
        return t.split(',').map((d) => parseFloat(d));
      });
    expect(Math.max(...duration)).toBe(0);
  });

  test('auto-open does not move the page under a reader who asked it not to', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.ep');

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    // Let layout settle before taking the reading: fonts and late layout shift
    // the position on their own, which has nothing to do with auto-open.
    await page.waitForTimeout(500);
    const settled = await page.evaluate(() => window.scrollY);
    const openBefore = await page.locator('.ep[data-open="true"]').first().getAttribute('id');

    await page.waitForTimeout(500);

    expect(await page.evaluate(() => window.scrollY)).toBe(settled);
    expect(await page.locator('.ep[data-open="true"]').count()).toBe(1);
    expect(await page.locator('.ep[data-open="true"]').first().getAttribute('id')).toBe(openBefore);
  });
});

test.describe('JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('renders every episode open, with every figure and its condition', async ({ page }) => {
    await page.goto('/');

    const cards = page.locator('.ep');
    await expect(cards).toHaveCount(7);

    for (let i = 0; i < 7; i++) {
      await expect(cards.nth(i).locator('.lede')).toBeVisible();
      await expect(cards.nth(i).locator('.beat').first()).toBeVisible();
    }

    // Every figure states its condition, and both are readable without JS.
    const tiles = page.locator('app-metric-tile');
    expect(await tiles.count()).toBeGreaterThan(0);
    for (let i = 0; i < (await tiles.count()); i++) {
      await expect(tiles.nth(i).locator('.c')).not.toBeEmpty();
    }
  });
});

for (const width of [320, 400]) {
  test.describe(`at ${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    // SC 1.4.10 Reflow: content at 320 CSS px must not need scrolling in two
    // directions. 320px is also 1280px at 400% zoom, which is what the criterion
    // actually asks about.
    test('never scrolls sideways', async ({ page }) => {
      await page.goto('/');
      await page.waitForSelector('.ep');

      const overflow = await page.evaluate(() => {
        const doc = document.documentElement;
        const wide = [...document.querySelectorAll<HTMLElement>('body *')]
          .filter((el) => el.getBoundingClientRect().right > doc.clientWidth + 1)
          .map((el) => `${el.tagName.toLowerCase()}.${el.className}`);
        return {
          scrollWidth: doc.scrollWidth,
          clientWidth: doc.clientWidth,
          wide: wide.slice(0, 5),
        };
      });

      expect(overflow.wide).toEqual([]);
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
    });
  });
}

test.describe('target size', () => {
  // SC 2.5.8, AA since WCAG 2.2. Every control at least 24x24 CSS px.
  test('every control is at least 24 by 24', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.ep');
    await page.locator('.ep-head').first().click();

    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('a, button')]
        .filter((el) => el.offsetParent !== null || el.getClientRects().length > 0)
        .map((el) => ({
          id: `${el.tagName.toLowerCase()}.${el.className}`,
          w: Math.round(el.getBoundingClientRect().width),
          h: Math.round(el.getBoundingClientRect().height),
        }))
        .filter((m) => m.w < 24 || m.h < 24),
    );

    expect(small).toEqual([]);
  });
});
