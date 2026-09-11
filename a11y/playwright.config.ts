import { defineConfig, devices } from '@playwright/test';

/**
 * The accessibility gate runs against the BUILT output served by the real SSR
 * server — what ships, not what the dev server improvises.
 *
 * Chromium is preinstalled in this environment at a revision Playwright does not
 * expect, so the binary is named outright rather than downloaded.
 */
const CHROMIUM = process.env['A11Y_CHROMIUM'] ?? '/opt/pw-browsers/chromium';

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
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
