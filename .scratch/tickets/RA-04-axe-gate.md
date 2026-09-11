# RA-04 — Automated AXE gate

**Size** M · **Spec** `../specs/SPEC-03-a11y-gate.md` · **Blocked by** RA-02

`CLAUDE.md` says the app MUST pass all AXE checks. The repo has no axe dependency.
`palette.spec.ts` covers contrast and nothing else — no roles, names, focus order,
landmarks or headings.

Add `@axe-core/playwright` + `@playwright/test`, script `pnpm a11y`, run against
the **built** output. Chromium is already at `/opt/pw-browsers` — do not run
`playwright install`.

**Four theme cells** (light explicit, dark explicit, system→light, system→dark —
the un-stamped branch is separately authored in `styles.scss`, not an alias).
**Two reel states per cell** (initial, and everything opened + skipped — a
`display:none` episode body is invisible to axe and a one-pass scan silently
skips most of the page's text).

Tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa, best-practice`. Zero
violations, no baseline file, no allowlist.

**Done when:** `pnpm a11y` fails the build on any violation and all eight scans are clean.
