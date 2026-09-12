# RA-05 — Manual a11y matrix

**Size** M · **Spec** `../specs/SPEC-03-a11y-gate.md`

Automated axe reaches roughly a third of WCAG. These are the plan's own manual
steps, still unrun, plus two AA criteria the plan missed.

1. Keyboard only, mouse untouched — whole page, focus visible, no trap
2. `prefers-reduced-motion: reduce` — all five motions defeated
3. JS disabled — every episode open, every figure *and its condition* readable
4. 320px — no horizontal scroll, no stranded tile
5. **200% zoom / 400% reflow — SC 1.4.10, AA, missing from the plan**
6. **Target size ≥24×24px — SC 2.5.8, new in WCAG 2.2 AA, missing from the plan**
7. Screen reader over the reel — `aria-expanded` announced, `aria-controls` correct

Record every result in `../EVIDENCE-a11y.md`. "Done" with no evidence is not done.

**Done when:** all seven recorded with outcomes.
