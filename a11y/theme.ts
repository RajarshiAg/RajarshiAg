import type { Page } from '@playwright/test';

/**
 * The three-state theme has four faces that can actually reach a reader, not
 * two: an explicit choice, and the un-stamped system state, which is a
 * separately authored branch in `styles.scss` rather than an alias of either.
 */
export const FACES = [
  { name: 'explicit light', stored: 'light', system: 'light' },
  { name: 'explicit dark', stored: 'dark', system: 'light' },
  { name: 'system light', stored: null, system: 'light' },
  { name: 'system dark', stored: null, system: 'dark' },
] as const;

export type Face = (typeof FACES)[number];

/** Mirrors ThemeService's storage key. */
const KEY = 'theme-mode';

export async function wearFace(page: Page, face: Face): Promise<void> {
  await page.emulateMedia({ colorScheme: face.system });
  await page.addInitScript(
    ({ key, stored }: { key: string; stored: string | null }) => {
      if (stored === null) localStorage.removeItem(key);
      else localStorage.setItem(key, stored);
    },
    { key: KEY, stored: face.stored },
  );
}
