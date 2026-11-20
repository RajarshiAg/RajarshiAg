# SPEC-03 — The accessibility gate

**Tickets:** RA-04 (automated) · RA-05 (manual matrix)
**Contract:** `CLAUDE.md` — "It MUST pass all AXE checks", WCAG **2.2 AA**.
Acceptance criterion, not a review nicety.

---

## What exists today

`palette.spec.ts` — contrast ratios on both faces. That is the whole automated
gate. It is good, and it is **one success criterion out of the set**. Nothing
checks roles, names, focus order, landmarks, or heading structure.

`package.json` has no axe dependency of any kind.

## Why not axe-in-jsdom

The plan already ruled on this (Task 5): jsdom has no layout, so it cannot
compute contrast, overlap, or target size. Running axe there produces a green
result that means very little. **Drive a real browser.**

This environment already has one: Chromium at `/opt/pw-browsers`, with
`PLAYWRIGHT_BROWSERS_PATH` and `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1` preset.
Do **not** run `playwright install`.

## RA-04 — automated sweep

Add `@axe-core/playwright` + `@playwright/test` as devDependencies. New script
`pnpm a11y`, run against the **built output**, not the dev server — the built
output is what ships and what the prerender produces.

Because `security.allowedHosts` is empty (RA-02), the SSR server currently 400s.
**RA-02 is a hard prerequisite for this ticket**, or serve
`dist/RajarshiAg/browser` as static files instead and note that SSR-specific
markup is then untested.

### Matrix — every cell must come back clean

| Face | How to force it |
|---|---|
| light, explicit | `data-theme="light"` stamped |
| dark, explicit | `data-theme="dark"` stamped |
| system → light | emulate `prefers-color-scheme: light`, nothing stamped |
| system → dark | emulate `prefers-color-scheme: dark`, nothing stamped |

Four cells, because the three-state theme means the un-stamped state is a real,
separately-authored branch in `styles.scss`, not an alias of either.

Per cell, scan **twice**: once with the reel at its initial state, once with
every episode opened and skipped. An episode body that is `display:none` is
invisible to axe, so a single-pass scan silently skips most of the page's text.

Tags: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `best-practice`.

**Zero violations. No baseline file, no allowlist.** If a rule genuinely does not
apply, that is a conversation, not a suppression committed quietly.

## RA-05 — the manual matrix

Automated axe reaches perhaps a third of WCAG. These are the plan's own manual
steps, unrun, and they are the other two thirds. Record the result of each in
`.scratch/EVIDENCE-a11y.md` — a claim of "done" without evidence is not done.

1. **Keyboard only, mouse untouched.** Tab through the entire page: open every
   episode, skip to numbers, advance with next, toggle theme, reach the CV link
   and every contact link. Focus visible at every stop. No trap. Tab order
   matches visual order.
2. **Reduced motion** — DevTools → Rendering → `prefers-reduced-motion: reduce`.
   No Lenis instance, no cursor element in the DOM, every reveal at its final
   state, no episode transition. All five motions defeated.
3. **JS disabled.** Every episode open. Every figure *and its condition string*
   readable. Nothing requires a press to be seen.
4. **320px width.** No horizontal page scroll. Chronology column above the title.
   No lone metric tile stranded in a row.
5. **200% zoom / 400% reflow** (WCAG 2.2 SC 1.4.10) — not in the plan, and it is
   an AA criterion the page must meet. Add it.
6. **Target size** (SC 2.5.8, new in 2.2, AA) — the skip and next buttons, and
   the episode head hit area, at ≥24×24 CSS px. Add it.
7. **Screen reader pass** — one run with VoiceOver or NVDA over the reel. Confirm
   `aria-expanded` is announced and `aria-controls` lands on the right body.

## Acceptance

- [ ] `pnpm a11y` exists, runs in CI-shaped conditions, and fails the build on any violation
- [ ] All four theme cells × both reel states clean
- [ ] All seven manual checks recorded with their result in `EVIDENCE-a11y.md`
- [ ] SC 1.4.10 and SC 2.5.8 explicitly covered — they are 2.2 AA and the plan missed both
