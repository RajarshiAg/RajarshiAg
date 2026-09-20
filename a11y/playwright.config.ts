import { defineConfig, devices } from '@playwright/test';

/**
 * The accessibility gate runs against the BUILT output served by the real SSR
 * server — what ships, not what the dev server improvises.
 *
 * Chromium is preinstalled in this environment at a revision Playwright does not
 * expect, so the binary is named outright rather than downloaded.
 */
import fs from 'node:fs';

const DEFAULT_CHROMIUM_PATHS = [
  process.env['A11Y_CHROMIUM'],
  '/opt/pw-browsers/chromium',
  `${process.env['HOME']}/.cache/ms-playwright/chromium-1217/chrome-linux64/chrome`,
].filter((p): p is string => Boolean(p) && fs.existsSync(p));

const CHROMIUM = DEFAULT_CHROMIUM_PATHS[0] ?? '/opt/pw-browsers/chromium';

export default defineConfig({
  testDir: '.',
  fullyParallel: false,
  forbidOnly: !!process.env['CI'],
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4000',
    ...devices['Desktop Chrome'],
    launchOptions: { executablePath: CHROMIUM },
  },
  webServer: {
    // Relative to this config's directory by default, and the build is at the
    // repo root.
    cwd: '..',
    command: 'node dist/RajarshiAg/server/server.mjs',
    url: 'http://localhost:4000/',
    // Locally this keeps the run fast; on CI a leftover server would mean
    // scanning a build nobody just made.
    reuseExistingServer: !process.env['CI'],
    timeout: 60_000,
  },
});
