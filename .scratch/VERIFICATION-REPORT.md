# Verification report — 2026-09-11

The handoff's §Remaining item 1 said "nothing below is verified without it".
It has now been run. This is the evidence.

**Toolchain used:** Node **22.22.3** fetched into the session scratchpad.
The machine's own `node` is **22.22.2**, which Angular 22 CLI rejects outright
(`requires a minimum Node.js version of v22.22.3`). See RA-01.

## Ran

| Step | Result |
|---|---|
| `pnpm install --frozen-lockfile` | ok |
| `pnpm test` | **26/26 green**, 5 files |
| `pnpm build` | **succeeds**, prerendered 1 static route, 12.5s |
| `grep -c "Auctions CMS" dist/RajarshiAg/browser/index.html` | **1** — reel content is in the served DOM |
| `node dist/RajarshiAg/server/server.mjs` | boots, then **HTTP 400 on every request** — see RA-02 |

## Findings that did NOT reproduce

- **The predicted SSR trip did not happen.** The handoff warned that
  `viewChild.required(Reel)` in `page.ts`, read by a `computed()` the template
  consumes in the same pass, would break the first build. It did not. No
  fallback for `episodeMark` is needed. Close that concern.

## Findings that are new

| # | Finding | Ticket |
|---|---|---|
| 1 | SSR server 400s every request — `angular.json` sets `security.allowedHosts: []` | RA-02 |
| 2 | Machine Node 22.22.2 < Angular's 22.22.3 floor; no `engines` field, no `.nvmrc` | RA-01 |
| 3 | `index.html` still carries `preconnect` to `fonts.googleapis.com` / `fonts.gstatic.com` after the builder inlined the fonts — two dead DNS hints | RA-03 |
| 4 | No AXE tooling in the repo at all. The accessibility acceptance criterion has no automated gate beyond `palette.spec.ts` | RA-04 |

## Prerender spot-checks

- Episode marks `01 / 07` … `07 / 07` all present — the owner's seven-episode
  order survived into the served DOM.
- **Fonts are inlined**: no `<link rel=stylesheet>` to Google Fonts in the
  output, 9 inline `<style>` blocks. Plan Task 1's validate is satisfied.
- Two `<noscript>` blocks present.
- `index.html` is 70,710 bytes — the whole reel, open, in one document.

## Design-drift check (handoff §"Late note")

| Artifact | Verdict |
|---|---|
| **Reel Palette Specimen** `471bdcee` | **NO DRIFT.** All twelve hexes across both faces match `PALETTE.md`, `src/app/theme/palette.ts` and `src/styles.scss` exactly, hairs included. The load-bearing check is clear. |
| **Structure, approved** `f01848c9` | **Stale.** Still six episodes in the old order, and still the pre-correction failing tokens (`#A77D49`, `#C3BBA3`, `#302C24`). Owner ruling: the plan wins. See RA-07. |
| **Centrepiece Comparison** | Superseded, not read, per the handoff. |
