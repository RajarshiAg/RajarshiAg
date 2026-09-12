# Accessibility evidence

SPEC-03: "a claim of 'done' without evidence is not done." Regenerate with
`pnpm a11y`. Last run 2026-09-11 on the built output, served by the real SSR
server. **16 tests, all passing.**

## RA-04 — the AXE gate

`a11y/axe.spec.ts`. Tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa,
best-practice`. Zero violations, no baseline file, no allowlist.

| Face | At rest | Every episode opened + skipped |
|---|---|---|
| explicit light | clean | clean (7) |
| explicit dark | clean | clean (7) |
| system light | clean | clean (7) |
| system dark | clean | clean (7) |

32 scans. Gate mutation-checked: an `<img>` without `alt` turns all eight tests red.

## RA-05 — the rest of WCAG

| # | Check | Status | Where |
|---|---|---|---|
| 1 | Keyboard alone: every control reachable, focus ring at every stop | **automated, passing** | `conformance.spec.ts` |
| 1b | Reel and theme operated by key, not just tabbed past | **automated, passing** | `conformance.spec.ts` |
| 2 | Reduced motion defeats all five motions | **automated, passing** | `conformance.spec.ts` |
| 3 | JavaScript disabled: every episode open, every figure and condition readable | **automated, passing** | `conformance.spec.ts` |
| 4 | No sideways scroll at 320 and 400px | **automated, passing** | `conformance.spec.ts` |
| 5 | SC 1.4.10 Reflow | **automated, passing** (320px cell) | `conformance.spec.ts` |
| 6 | SC 2.5.8 Target Size, ≥24×24 | **automated, passing** | `conformance.spec.ts` |
| 7 | Screen reader over the reel | **NOT DONE — owner work** | — |

### Check 7 is the outstanding one

It needs a person driving VoiceOver or NVDA, and cannot be faked headless.
What to confirm: that `aria-expanded` is announced as an episode opens and
closes, and that `aria-controls` lands on the right body. Record the result here.

### Partial coverage, stated honestly

- **Check 4** also asks that the chronology column sits above the title and that
  no lone metric tile is stranded in a row. Only horizontal overflow is
  automated; the layout half is visual and belongs with `/impeccable audit`.
- **Check 5** is exercised at a 320px viewport, which is the width SC 1.4.10
  names. A literal 200% browser zoom is not separately driven.

## Defects these checks found

1. **The no-JS page had never worked.** `<noscript><style>` is escaped by the
   build into literal text, so six of seven episodes were collapsed and
   unreadable for anyone without scripting — against BRIEF.md §5. Fixed in
   `8a47101` by keying the rules off a class the head script adds.
2. **Reduced motion left the hero stagger running.** The reset cleared
   `animation-duration` but not `animation-delay`, and `fill-mode: both` held the
   second line and the role at their start frame for 90ms and 180ms. Fixed in
   `78eacf8`.
