# `/impeccable audit` — 2026-09-11

Technical audit of the shipped build, not a design critique. Nothing here is
fixed by this document; each finding names the command that owns it.

**Evidence base.** The built SSR server (`node dist/RajarshiAg/server/server.mjs`)
driven by Chromium at 320, 400 and 1280 CSS px, plus a reduced-motion pass; the
bundled detector over every UI source; `pnpm a11y` (16 tests, 32 AXE scans across
four theme faces); `pnpm test` (57 unit tests). Carry-ins from the handoff were
checked first rather than rediscovered.

---

## Audit health score

| # | Dimension | Score | Key finding |
|---|---|---|---|
| 1 | Accessibility | 3 | Under reduced motion every head reports `aria-expanded="true"` and cannot be collapsed — an accurate state, but a control that does nothing |
| 2 | Performance | 3 | 98 KB gzipped of JavaScript for a page whose content is entirely prerendered |
| 3 | Responsive design | 3 | At ~400px a three-tile figure grid leaves one tile alone in its row — the one reflow rule BRIEF §6 names outright |
| 4 | Theming | 4 | No hard-coded colour anywhere in `src/app`; four theme faces pass AXE |
| 5 | Implementation integrity | 4 | Detector returns `[]` across every UI source; no drift found |
| **Total** | | **17/20** | **Good — address the three P1/P2 items below** |

## Implementation integrity verdict — **pass**

The implementation expresses one product-specific system, not a template. Every
figure traces to `PRODUCT.md` and carries its mandatory `condition`; the episode,
metric tile, section rule, footer HUD and theme service are exactly the reusable
pieces BRIEF §7 asked for and there are no others. Motion is the five named
things and nothing else. The detector reports `[]` over `page`, `reel`,
`episode`, `ui`, `theme`, `app` and `styles.scss`.

## Executive summary

- **17/20 (Good).** No P0. Two P1, four P2, one P3.
- Top issues: the reduced-motion head that cannot collapse (P1); the orphan
  metric tile at ~400px (P1, and the single reflow rule the brief states
  explicitly); the uncorrected handover shift of up to 66px (P2).
- The two P1s are both narrow and both land in `/impeccable polish`.

---

## Findings

### [P1] A head that says it is expanded, and cannot be collapsed
- **Location:** `src/app/reel/reel.html:6`, `src/app/reel/episode.html:4`
- **Category:** Accessibility
- **Evidence:** reduced-motion pass — 7 of 7 episodes open, all seven heads
  `aria-expanded="true"`; pressing head 3 leaves open count at 7 and that head's
  `aria-expanded` at `"true"`.
- **Impact:** `allOpen` ORs over `openIndex`, so while it is set no press can
  change what is rendered. The state reported is honest — the body *is*
  expanded — but the control is inert, and a screen-reader user who presses it
  expecting a collapse gets no change and no announcement. This is the cost of
  the reduced-motion ruling, and it was known when the ruling was made.
- **WCAG:** 4.1.2 Name, Role, Value (state accurate but not operable). Not a
  failure of 2.1.1 — the reel remains fully readable by keyboard.
- **Recommendation:** let a press collapse that one episode while `allOpen`
  stands: the open set becomes per-episode rather than a single index OR-ed with
  a global flag. Cheapest honest shape is a `Set<number>` of episodes the reader
  has closed, consulted only while `allOpen` is set.
- **Suggested command:** `/impeccable polish`

### [P1] One metric tile alone in its row at ~400px
- **Location:** `src/styles.scss:105` (`.figs`, `minmax(168px, 1fr)`)
- **Category:** Responsive design
- **Evidence:** at 400px the grid is 344px wide and resolves to two columns;
  a three-metric episode lays out `[171, 171]` then `[171]` — one tile, half a
  row, empty space beside it. At 320px the grid is one column (every tile fills
  its row: correct). At 1280px three tiles sit across: correct.
- **Impact:** BRIEF §6 names this exact failure — *"Metric tiles reflow to a
  count they fill — never one tile alone in a row."* It reads as a layout bug on
  the most common phone width, and it is the figures — the thing the 40-second
  reader came for — that it happens to.
- **Recommendation:** make a trailing odd tile span the remaining tracks
  (`.figs > app-metric-tile:last-child:nth-child(odd) { grid-column: 1 / -1 }`
  is wrong for the 3-across desktop case; scope it to the two-column range with
  a container or media query). Alternatively raise the floor so the grid stays
  one column below ~520px.
- **Suggested command:** `/impeccable polish`

### [P2] Handover layout shift, up to 66px, uncorrected
- **Location:** `src/app/reel/reel.ts` — `showEpisode`'s `offScreen` guard
- **Category:** Performance / Responsive
- **Evidence:** desktop scroll of the whole reel, normal motion: four jumps,
  largest 66px. Reduced motion: zero (nothing collapses now).
- **Impact:** `holdStill` only corrects a collapse that is *fully* above the
  fold (`bottom <= 0`). A collapse straddling the fold animates visibly and
  shifts what is below it, which is the jolt the correction exists to prevent —
  just at a smaller amplitude.
- **Recommendation:** deliberate. Correcting a partly-visible collapse means
  moving the page under an animation the reader is watching, which BRIEF §4
  calls scroll hijacking. Either accept 66px as the price of not hijacking, or
  correct only the off-screen portion. Do not "fix" it by widening the guard.
- **Suggested command:** `/impeccable animate` (only if the owner judges 66px
  too much; otherwise leave)

### [P2] 98 KB gzipped of JavaScript for a fully prerendered page
- **Location:** `dist/RajarshiAg/browser/main-*.js`
- **Category:** Performance
- **Evidence:** 312 KB raw / 98 KB gzipped, one chunk. CSS is 1.1 KB gzipped;
  component styles are inlined into the prerendered document.
- **Impact:** every word of content is in the served HTML and readable without
  JS, so the bundle buys only the reveal behaviour, smooth scroll, the cursor
  and the theme toggle. On a slow connection the reader gets the whole page
  first, which is the right failure mode — but Lenis and the hydration runtime
  are a large share of it.
- **Recommendation:** measure before cutting. Lenis is the owner's named quality
  across three references and should not be dropped to save bytes; deferring its
  import until first scroll is the cheap win.
- **Suggested command:** `/impeccable optimize`

### [P2] Without JavaScript, every body is open and every head says `false`
- **Location:** `src/styles.scss:181-198`
- **Category:** Accessibility
- **Evidence:** the no-JS rules force `grid-template-rows: 1fr` from CSS; the
  attribute is bound in the template and cannot be reached by CSS.
- **Impact:** the inverse of the P1 above — the content is visible, the
  attribute claims it is collapsed. A screen reader without JS (rare, but the
  combination exists) is told the opposite of what is on screen.
- **Recommendation:** render `aria-expanded` from SSR state that the no-JS path
  shares, or drop `aria-expanded` from the head when the reel cannot animate at
  all. Neither is free; the current trade was deliberate.
- **Suggested command:** `/impeccable harden`

### [P2] Touch targets between 24 and 44 px tall
- **Location:** `.skip` (191×34), `.next` (76×34), the theme toggle (114×30),
  `.cta` (162×40), the skip link (156×37) — identical at all three widths
- **Category:** Accessibility
- **Impact:** all clear WCAG 2.2 AA's 24×24 minimum (2.5.8), so this is **not**
  a violation; none reach the 44×44 of AAA (2.5.5). On a phone the 30px theme
  toggle in the footer is the one that will actually be missed.
- **Recommendation:** add vertical padding to the footer controls only. Do not
  inflate `.skip` and `.next` — their size is the typographic register.
- **Suggested command:** `/impeccable polish`

### [P3] Episode 06 publishes a figure that says "Not measured"
- **Location:** `src/app/content/reel.ts:330-337`
- **Category:** Implementation integrity
- **Impact:** none — this is RA-09's deliberate outcome and it is the honest
  choice: the pipeline has no baseline of its own, so it borrows none. Recorded
  here only so the audit does not leave it looking like an oversight.
- **Recommendation:** leave it.

---

## Patterns and systemic issues

**One pattern, and it is the same trade twice.** Both state-accuracy findings
(P1 head, P2 no-JS) come from the same seam: rendered state is owned by the
component, while two fallback paths (CSS no-JS, and now the reduced-motion
`allOpen` flag) change what is *shown* without going through the same signal
that drives `aria-expanded`. A single per-episode open set consulted by every
path would close both.

No other pattern. Theming has no hard-coded colour to find, the detector is
clean, and there is no repeated shortcut across components.

## Positive findings

- **Every figure carries its condition by type.** `Metric.condition` is
  mandatory, so the note cannot be lost by omission — the constraint is enforced
  by the compiler, not by review.
- **No horizontal overflow at 320, 400 or 1280**, and the chronology column sits
  above the title at both narrow widths, exactly as BRIEF §6 requires.
- **Heading order is clean end to end:** one `h1`, `h2` per section, `h3` for
  beliefs and the Further-work band head, `h4` for its items.
- **Zero hard-coded colours in `src/app`**; four theme faces, 32 AXE scans, no
  violations, no baseline file and no allowlist.
- **The reduced-motion page has no moving parts at all** — not merely faster
  ones. Zero automatic scroll, zero automatic opens, zero transitions.

## Recommended actions

1. **[P1] `/impeccable polish`** — the reduced-motion head that cannot collapse,
   and the orphan metric tile at ~400px. Both are small and both are the ones a
   reader would actually notice.
2. **[P2] `/impeccable harden`** — the no-JS `aria-expanded` mismatch, if the
   owner wants it closed rather than documented.
3. **[P2] `/impeccable optimize`** — defer the Lenis import; measure first.

The P2 handover shift and the P3 figure are recorded deliberately unfixed.

---

## `/impeccable polish` — outcome, 2026-09-11

One bounded pass, both P1s, nothing else touched.

**The inert head is fixed.** `Reel` now answers one question — `isOpen(i)` — and
a press while `allOpen` stands toggles that episode's membership of a `closed`
set. Confirmed on the built page: 7 open, press head 3, 6 open, that head's
`aria-expanded` reads `false`. Two mutations (a press that only ever deletes
from the set; an `isOpen` that ignores it) each turn the new unit test red.

**The orphan tile is fixed.** `.figs` is now its own inline-size container, and
in the 337–505px band — the only band where three tiles meet two columns — the
third spans the row. Swept 320, 360, 392, 400, 440, 500, 560, 640, 720, 900 and
1280px on the built page: zero rows that fail to fill their grid, zero
horizontal overflow at any width.

Two a11y tests had encoded the old behaviour and were corrected, not relaxed:
the conformance test now asserts every episode is open *and* every head says so,
and the axe sweep no longer presses a head to reveal a body, because pressing
one now closes it.

**Left as recorded:** the 66px handover shift, the no-JS `aria-expanded`
mismatch, the 30px theme toggle (AA-compliant at 24px; reaching AAA's 44px would
cost the footer's typographic rhythm, which is an owner's call, not a polish
one), and the bundle. Gates after the pass: typecheck clean, 58 unit tests,
16 a11y tests, detector `[]`.
