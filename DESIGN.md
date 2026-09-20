---
name: Rajarshi Agarwal — Portfolio
description: A single prerendered page whose spine is chronological; bronze on tinted paper, nothing decorative.
colors:
  ground: '#E1D9C1'
  surface: '#EBE8E2'
  edge: '#7E7468'
  ink: '#0E0E0E'
  ink-dim: '#59544A'
  accent: '#745026'
  hair: 'rgba(14, 14, 14, 0.16)'
  hair-2: 'rgba(14, 14, 14, 0.08)'
  ground-dark: '#0E0E0E'
  surface-dark: '#17150F'
  edge-dark: '#70665A'
  ink-dark: '#EDE7D6'
  ink-dim-dark: '#A29A87'
  accent-dark: '#CB9C5E'
  hair-dark: 'rgba(237, 231, 214, 0.18)'
  hair-2-dark: 'rgba(237, 231, 214, 0.08)'
typography:
  display:
    fontFamily: "Archivo, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 'clamp(38px, 8vw, 96px)'
    fontWeight: 800
    lineHeight: 0.94
    letterSpacing: '-0.03em'
    fontVariation: "'wdth' 112"
  headline:
    fontFamily: "Archivo, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 'clamp(24px, 3.4vw, 40px)'
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: '-0.028em'
    fontVariation: "'wdth' 108"
  title:
    fontFamily: "Archivo, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 'clamp(21px, 2.5vw, 29px)'
    fontWeight: 700
    lineHeight: 1.14
    letterSpacing: '-0.02em'
    fontVariation: "'wdth' 106"
  lede:
    fontFamily: "Archivo, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 'clamp(22px, 2.9vw, 32px)'
    fontWeight: 700
    lineHeight: 1.14
    letterSpacing: '-0.022em'
  figure:
    fontFamily: "Archivo, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 'clamp(22px, 2.6vw, 30px)'
    fontWeight: 900
    lineHeight: 1
    letterSpacing: '-0.03em'
    fontFeature: 'tabular-nums'
    fontVariation: "'wdth' 116"
  body:
    fontFamily: "'IBM Plex Sans', system-ui, sans-serif"
    fontSize: '16px'
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 'normal'
  body-small:
    fontFamily: "'IBM Plex Sans', system-ui, sans-serif"
    fontSize: '15px'
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 'normal'
  label:
    fontFamily: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: '11px'
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: '0.14em'
  control:
    fontFamily: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: '10.5px'
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: '0.13em'
rounded:
  none: '0'
  full: '50%'
spacing:
  hair: '1px'
  xs: '6px'
  sm: '9px'
  md: '14px'
  lg: '20px'
  xl: '26px'
  '2xl': '34px'
  '3xl': '52px'
  '4xl': '74px'
components:
  button-next:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.ground}'
    typography: '{typography.control}'
    rounded: '{rounded.none}'
    padding: '10px 15px'
  button-next-hover:
    backgroundColor: '{colors.accent}'
    textColor: '{colors.ground}'
  button-skip:
    backgroundColor: 'transparent'
    textColor: '{colors.ink}'
    typography: '{typography.control}'
    rounded: '{rounded.none}'
    padding: '9px 14px'
  button-skip-hover:
    backgroundColor: 'transparent'
    textColor: '{colors.accent}'
  button-theme:
    backgroundColor: 'transparent'
    textColor: '{colors.ink}'
    typography: '{typography.control}'
    rounded: '{rounded.none}'
    padding: '6px 10px'
  cta:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.ground}'
    typography: '{typography.control}'
    rounded: '{rounded.none}'
    padding: '12px 16px'
  chip:
    backgroundColor: 'transparent'
    textColor: '{colors.ink-dim}'
    rounded: '{rounded.none}'
    padding: '3px 7px'
  metric-tile:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.ink}'
    rounded: '{rounded.none}'
    padding: '18px 16px'
  episode-head:
    backgroundColor: 'transparent'
    textColor: '{colors.ink}'
    typography: '{typography.headline}'
    rounded: '{rounded.none}'
    padding: '26px 0'
  cursor:
    backgroundColor: 'transparent'
    rounded: '{rounded.full}'
    size: '22px'
---

# Design System: Rajarshi Agarwal — Portfolio

## Overview

**Creative North Star: "The Reel"**

The site is one prerendered page whose spine is chronological. The work is not a
grid of cards to be sampled in any order; it is a sequence with a beginning, and
the order carries meaning. Depth is scroll distance, not navigation. Every visual
decision follows from that: a single column of meaning, section headings that are
rules with a label rather than full-viewport statements, and one signature move —
an episode opening into its evidence — that is the only place motion carries
meaning.

The material is paper and ink. A warm tinted ground (`#E1D9C1`) carries near-black
ink (`#0E0E0E`), and exactly one pigment — bronze — is spent sparingly on the
thing currently being read. The warmth sits in the paper, never in the ink. There
is no accent switcher and no randomiser: that was cut by the owner after seeing
the alternatives rendered, because a colour randomiser on a portfolio is variety,
not meaning. A monospace face is the second voice, used small, for eyebrows,
episode marks, controls, and the footer HUD; the technical register is carried
there and never by the display face.

The site is itself the work sample, so craft is load-bearing rather than
decorative: accessibility is a product principle (WCAG 2.2 AA, clean AXE on every
theme face), all content exists in the served DOM and JavaScript changes only what
is _revealed_, and nothing sits at `opacity: 0` waiting for an observer.
Confirmed anti-references, all earned from the owner's review of named reference
sites: section headings that consume a full viewport, a current-section indicator
duplicated in the header and the footer, cramped work cards, WebGL for a cursor,
counting-up number animations, and a `100vh` hero.

**Key Characteristics:**

- One column of meaning; nothing but the hero owns a screen.
- Zero radius everywhere except the cursor ring. Hairlines do the separating.
- One pigment (bronze), spent on the open episode and nothing else.
- Display face is heavy, wide, and tightly tracked; mono is small, spaced, and uppercase.
- Flat by construction: no shadow token exists.
- Every reveal resolves instantly under `prefers-reduced-motion`.

## Colors

Tinted paper, near-black ink, one pigment used sparingly — with a dark face that
inverts the ground rather than restating the system in new hues.

### Primary

- **Struck Bronze** (`#745026` light / `#CB9C5E` dark): the only pigment in the
  system. It marks the episode currently open (its title and its `NN / 07` mark),
  the beat keys inside it, the emphasised word in a lede, §02's figures, the HUD
  dot, the cursor ring, and every hover and focus state. It is never a background
  for text.

### Neutral

- **Bone** (`#E1D9C1` light / `#0E0E0E` dark) — `--ground`: the page. Warm on the
  light face; on the dark face the ink and the ground trade places.
- **Leaf** (`#EBE8E2` light / `#17150F` dark) — `--surface`: raised only by tone,
  never by shadow. Its one job is the metric tile.
- **Ink** (`#0E0E0E` light / `#EDE7D6` dark) — `--fg`: body and headline text, and
  the fill of the one solid button (`Next`, `CTA`).
- **Ink Dim** (`#59544A` light / `#A29A87` dark) — `--fg-dim`: supporting prose,
  every mono label, metric conditions. 5.34:1 / 6.94:1 on ground — dim is a tone,
  not a contrast exemption.
- **Edge** (`#7E7468` light / `#70665A` dark) — `--edge`: the visible boundary of
  the skip button, the stack chips, and the theme toggle. Held to 3:1 on both
  grounds so those objects read as objects.
- **Hairline** (`--hair`, ink at 16–18% / `--hair-2`, ink at 8%): section rules,
  episode separators, beat separators, and the 1px gaps that draw the metric grid.

### Named Rules

**The One Pigment Rule.** There is exactly one accent token, and it has a
light-ground and a dark-ground value. No component hard-codes a hex; every themed
surface reads the six tokens and nothing else. If the pigment is ever revisited,
the page has exactly one value to change.

**The Warmth-In-The-Paper Rule.** The ground carries the colour temperature; the
ink stays neutral near-black. Never tint the text to add warmth.

**The Contrast-Checked Rule.** No accent value ships without a measured ratio.
Three tokens from the approved comp were replaced for failing AA (`#A77D49` at
2.63:1, `#C3BBA3` at 1.36:1, `#302C24` at 1.39:1). `Docs/design/PALETTE.md` is the
source; `palette.spec.ts` asserts the ratios.

## Typography

**Display Font:** Archivo, variable width and weight (`'Helvetica Neue'`, Arial, sans-serif)
**Body Font:** IBM Plex Sans (system-ui, sans-serif)
**Label/Mono Font:** IBM Plex Mono (ui-monospace, SFMono-Regular, Menlo, monospace)

**Character:** Archivo is run heavy (700–900), widened (`font-stretch` 106–116%)
and tracked tight (−0.02 to −0.03em), so headings read as set type rather than as
large text. Plex Sans underneath is plain and unemphatic on purpose; Plex Mono is
the technical second voice and only ever appears small, letterspaced, and
uppercase.

### Hierarchy

- **Display** (800, `clamp(38px, 8vw, 96px)`, 0.94, `wdth` 112): the hero name, uppercase, one per page.
- **Headline** (800, `clamp(24px, 3.4vw, 40px)`, 1.02, `wdth` 108): episode titles. The only text that turns bronze on open.
- **Lede** (700, `clamp(22px, 2.9vw, 32px)`, 1.14, max 24ch): the first line inside an open episode; `<em>` inside it is bronze, not italic.
- **Title** (700, `clamp(21px, 2.5vw, 29px)`, 1.14, max 22ch): §00 beliefs and §03's further-work items — the same weight, so both read as items rather than prose.
- **Figure** (900, `clamp(22px, 2.6vw, 30px)`, 1, `tabular-nums`, `wdth` 116): metric values only. The heaviest thing on the page, and it never animates.
- **Body** (400, 16px, 1.55): page default. Prose drops to 15px and is capped at 52–60ch; the reel's beats are capped at 66ch.
- **Label** (400, 10–11px, 0.06–0.14em, uppercase): eyebrows, episode dates and roles, the `NN / 07` mark, chips, metric labels, the footer HUD, and every control.

### Named Rules

**The Two-Tier Rule.** There is a hard jump between the display tier and the
functional tier, and nothing lives in the middle. Headings are `clamp()`ed from
21px to 96px; everything functional is 10–16px. The gap is what makes the page
read as composed.

**The Small-Mono Rule.** The mono face never grows. If a technical label needs
more presence, it gets more letterspacing or more space around it — never a
larger size and never the display face.

## Layout

One centred column: `max-width: 1120px` with a 28px gutter (`.wrap`), and no
second column of navigation anywhere. Section headings are a flex row — label,
then a 1px bar that fills the rest of the line — with 74px of air above and 26px
below, so a heading always shares the viewport with the content beneath it.

The recurring grid is a two-column split at `1fr 1fr` with a 34px gap, used by
§00's beliefs, §03's prose and its further-work band. It collapses to one column
at 720px. Inside the reel, the episode head is `104px 1fr auto` (date, title,
mark) and the open body is `104px 1fr`; below 720px the date moves to its own full
row above the title and the gutter column disappears, which is the responsive
behaviour the brief specifies for the chronology column. Beats are `82px 1fr`.

Metric tiles are `repeat(auto-fit, minmax(168px, 1fr))` with a 1px gap over a
hairline background, so the gaps _are_ the rules. `auto-fit` collapses tracks it
cannot fill, which satisfies "never one tile alone in a row" at almost every
width; the one exception — three tiles where exactly two columns fit — is caught
by a container query on the grid's own width (`337px ≤ width ≤ 505px`) that spans
the third tile across both columns. The grid declares `container-type: inline-size`
so that query reads the real column count instead of guessing from the viewport.

Vertical rhythm is carried by hairlines rather than by a spacing scale: rows pad
26px and close with a `1px solid var(--hair)` border. Breakpoints in use: 560px
(the section rule's trailing note drops), 720px (every two-column grid collapses).
No horizontal page scroll at any width.

### Named Rules

**The Rule-Is-The-Heading Rule.** A section heading is a label and a hairline. It
never gets a display size, a background, or a screen of its own.

**The One-Surface HUD Rule.** Scroll position, current episode, coordinates and
theme state live in the footer only. The header does not repeat them.

## Elevation & Depth

**There are no shadows.** No `box-shadow` is declared anywhere in the system and
no elevation token exists. Depth is tonal and linear: `--surface` sits a step off
`--ground` to lift a metric tile, and hairlines at 8% and 16% ink draw every other
boundary. The single overlay in the system — the cursor ring — is a 1px stroke and
a 18% accent wash, not a floated object.

### Named Rules

**The Flat-Paper Rule.** Nothing floats. If an element needs to separate from the
page, give it `--surface`, a hairline, or space — in that order. Adding a shadow
is a design change, not a polish.

**Exception, scoped:** the hero canvas translates layers on Z inside one declared
`perspective` container. That is parallax, not elevation — no shadow is added and
nothing outside the hero floats. See _Visual Mechanics Reference → Hero canvas_.

## Shapes

Zero radius, everywhere. Buttons, chips, tiles, the theme toggle and the skip
link are all square, and the only curve in the system is the cursor ring at
`border-radius: 50%`. Borders are a single hairline weight (1px) in three
strengths: `--edge` for objects the reader can operate, `--hair` for section and
episode separation, `--hair-2` for separation inside an episode. The recurring
silhouette is a full-width row closed by a rule — beliefs, episodes, further-work
items, contact links and beats are all the same shape at different scales.

## Components

### Buttons

- **Shape:** square (`0` radius) in every variant.
- **Primary — `Next`, and the §04 CTA:** solid ink on the page ground (`background: var(--fg)`, `color: var(--ground)`), mono at 10.5px/0.13em uppercase, padding `10px 15px` (`12px 16px` for the CTA).
- **Hover:** the fill becomes bronze. **Disabled:** `opacity: 0.55`, cursor default — used on the last episode's `Next`.
- **Ghost — `Skip to the numbers`, theme toggle:** transparent, `1px solid var(--edge)`, ink text; on hover both the border and the text go bronze.
- **Focus:** global — `2px solid var(--accent)` outline at `3px` offset. Never removed.

### Chips

- **Style:** transparent with a `1px solid var(--edge)` border, mono 10px/0.06em, `--fg-dim` text, padding `3px 7px`, wrapped in a 6px-gap flex row.
- **State:** static. They list a stack; they are not filters and have no selected state.

### Cards / Containers

The system has no card. The metric tile is the only bounded container:
`--surface` background, `18px 16px` padding, square, no border of its own — the
1px grid gap over a hairline background draws its edges. Inside: a mono label, a
figure (bronze when the tile is marked accented), and a condition line pinned to
the bottom with `margin-top: auto`. How the tile and the other full-width rows
raise and reveal is fixed in _Visual Mechanics Reference → Elevation on reveal_.

### Navigation

There is none, by thesis. The page's only persistent controls are a skip link
(off-screen until focused, then pinned 8px from the top-left over `--surface`) and
the footer HUD. A thin auto-hiding header is permitted under the constraints in
_Visual Mechanics Reference → Navigation flow_; it carries no section list and no
scroll readout, so the One-Surface HUD Rule is unaffected.

### Episode (signature component)

The one complex component. The head is a real `<button>` spanning the full row —
date, title, `NN / 07` mark — carrying `aria-expanded` and `aria-controls`; the
title and mark turn bronze while open. The body opens by animating
`grid-template-rows` from `0fr` to `1fr` over 320ms on the shared easing curve, so
nothing has to measure a height, and the clipped wrapper toggles `visibility` so
collapsed content leaves the accessibility tree without leaving the DOM. Three
states: collapsed, open, and open-with-numbers-revealed (`Skip to the numbers`
hides itself and reveals that episode's tiles). A collapse that happens off-screen
is made instant (`data-instant`) so the scroll compensation can measure the shift
in one frame.

### Footer HUD

A wrapping mono row: a bronze 6px square, then scroll position, current episode,
coordinates, and the theme toggle. It is the only place any of those appear.

## Do's and Don'ts

### Do:

- **Do** read the six theme tokens (`--ground`, `--surface`, `--edge`, `--fg`, `--fg-dim`, `--accent`) plus the two hairlines. Nothing hard-codes a hex.
- **Do** separate with a hairline, a tonal step, or space — in that order.
- **Do** keep every new surface square (`0` radius) and every border 1px.
- **Do** set headings in Archivo at 700–900 with negative tracking and a widened `font-stretch`; set every functional label in Plex Mono at 10–11px, uppercase, letterspaced.
- **Do** contrast-check any new colour value against both faces before it ships, and record the ratio in `Docs/design/PALETTE.md`.
- **Do** ship every state in the served DOM and reveal it with JavaScript. The page must read fully with JS disabled — where it does, every episode renders open.
- **Do** resolve every reveal instantly under `prefers-reduced-motion`, and route anything that moves the page through `ScrollPort`, because Lenis owns the scroll position while it runs.
- **Do** keep a figure paired with its condition. Every time-saving number states that it measures human analyst time only.

### Don't:

- **Don't** add a shadow, a radius, or a second accent. Each is a change to the system, not a polish of it.
- **Don't** let a section heading own a viewport, and don't repeat the footer HUD in a header.
- **Don't** animate a number. Counting-up figures delay the one thing the reader came for and read as generated.
- **Don't** take the scrollbar. Auto-advance may follow the reader's scroll; it may never scroll for them except in response to a control they pressed.
- **Don't** pass `behavior: 'smooth'` to a scroll call. It is a JS argument and overrides the reduced-motion `scroll-behavior: auto !important` reset.
- **Don't** build a project gallery, a card grid, or a `100vh` hero.
- **Don't** reach for WebGL. The cursor is a lerped `translate3d` element on `(pointer: fine)` and nothing more.
- **Don't** invent a figure, a date, a client name, or a belief statement. `PRODUCT.md` is the only source, and where it records none the field stays `null`.

# Visual Mechanics Reference

The sections above define the material. This one defines the **mechanics**: the
specific interactions the site targets, written as numbers a reviewer can check
rather than as links to sites we admired. Every value here is a constraint, not
a suggestion. Where a mechanic narrows or overrides a rule stated earlier in this
document, the override is named in place — nothing in this file is left holding
two answers.

## Shared motion constants

These already exist in the codebase and are the only values a new mechanic may use.

| Constant         | Value                                                 | Where it lives                            |
| ---------------- | ----------------------------------------------------- | ----------------------------------------- |
| Easing           | `cubic-bezier(0.16, 1, 0.3, 1)`                       | every transition in the system            |
| Damping factor   | `0.16` per frame                                      | `cursor.component.ts`, the reference lerp |
| Perspective      | `1200px`                                              | `ambient-layer.component.ts`              |
| Episode duration | `320ms`                                               | `--dur`                                   |
| Reveal duration  | `650ms`                                               | reveal choreography                       |
| Pointer source   | `PointerTracker.nx()` / `.ny()`, normalised `0..1`    | one rAF-throttled `pointermove`           |
| Scroll source    | `ScrollPort` signals, fed by one `lenis.on('scroll')` | `scroll-port.service.ts`                  |

**The One-Clock Rule.** No mechanic in this section may open a `scroll`,
`resize`, or `pointermove` listener, or start a `requestAnimationFrame` loop of
its own. Pointer-driven mechanics read `PointerTracker`; scroll-driven mechanics
read `ScrollPort`. Two readers on two clocks disagree for a frame around every
correction, and that disagreement is visible as jitter — it was the defect that
produced this rule.

## Hero canvas — layered SVG in 3D

Layered vector geometry set over the portrait (`Docs/photo.jpg`), moving on the
pointer as a set of planes at different depths rather than as one image.

**Construction**

- The hero is one stacking container: `perspective: 1200px` on the wrapper,
  `transform-style: preserve-3d` on the layer group. Perspective is declared
  once, on the wrapper — never repeated per layer, which flattens the group back
  into independent 2D transforms.
- Geometry ships as inline SVG in the served DOM. No `<canvas>`, no WebGL, no
  runtime geometry generation. The portrait is the rearmost layer; the vector
  layers sit in front of it.
- Depth is assigned in three discrete steps and no more: `translateZ(-40px)`,
  `0`, `translateZ(40px)`. Parallax amplitude is proportional to the step, so
  the front layer travels furthest.
- Per-layer transform is a single composited string, matching the existing
  ambient layer:
  `translate3d(<dx>px, <dy>px, <z>px) rotateX(<rx>deg) rotateY(<ry>deg)`.
  Translation, rotation, opacity only — nothing that triggers layout or paint.

**Damping**

- Pointer target comes from `PointerTracker.nx()/.ny()`, recentred to `-0.5..0.5`.
- The rendered value approaches the target by `0.16` per frame — the same
  damping as the cursor, so the two do not read as two different systems.
- Rotation is clamped to **±6°** on each axis; translation to **±24px** on the
  furthest layer. Above that the portrait shears and stops reading as a face.

**Scope and limits**

- The hero remains under a full viewport. The `100vh` hero is a recorded
  anti-reference (Overview) and 3D does not exempt it.
- Depth here is **parallax, not elevation**. The Flat-Paper Rule still holds:
  no `box-shadow` appears, and no layer is separated from the page by a float.
  Z-translation inside one declared perspective container is the single
  exception to "nothing floats", and it is confined to the hero.
- `(pointer: fine)` only. On touch and under `prefers-reduced-motion` the group
  renders at its rest transform — layered, still, and legible. The portrait and
  every vector layer are in the DOM either way.
- The hero is prerendered. It must be correct in the SSR output with no pointer
  ever having moved.

## Navigation flow — blurred header, velocity-driven

**This narrows "### Navigation — there is none, by thesis."** A header is
permitted only as a thin, auto-hiding bar. It carries no section list, no scroll
readout, and no episode mark: the One-Surface HUD Rule is unchanged, and
duplicating the footer HUD in the header remains a recorded anti-reference.

- Surface: `background: color-mix(in srgb, var(--ground) 85%, transparent)` with
  `backdrop-filter: blur(12px)` and the `-webkit-` prefix — the identical recipe
  the sticky `.ep-head` already uses. One blur value in the system.
- Separation is a `1px solid var(--hair)` bottom rule. No shadow, no radius.
- Hide/show is driven by **Lenis velocity**, read from `ScrollPort`, never from
  a `scroll` listener and never by differencing `window.scrollY` between frames:

  | Condition                         | State                                      |
  | --------------------------------- | ------------------------------------------ |
  | `velocity > 0.5` (scrolling down) | hidden — `translate3d(0, -100%, 0)`        |
  | `velocity < -0.5` (scrolling up)  | shown — `translate3d(0, 0, 0)`             |
  | `\|velocity\| <= 0.5`             | unchanged — the dead band prevents flicker |
  | `ScrollPort.y() < 64`             | always shown, regardless of velocity       |

- Transition: `transform 320ms cubic-bezier(0.16, 1, 0.3, 1)`. Transform only —
  never `height`, `top`, or `display`.
- The bar never hides while it holds focus, and never hides under
  `prefers-reduced-motion`. A control the keyboard can reach must not leave the
  screen on a scroll the keyboard caused.
- **Not yet implemented:** `ScrollPort` publishes `y` and `progress`. This
  mechanic requires a `velocity` signal on the same subscription. It is the one
  addition this section authorises.

## Elevation on reveal — GPU transforms, tonal contrast

**This scopes "### Cards / Containers — the system has no card."** No card is
introduced. The mechanic applies to the surfaces that already exist: metric
tiles, episode rows, tenets, timeline items, contact rows.

- Every state change is a compositor transform. The permitted properties are
  `transform` (`translate3d` / `scale3d`), `opacity`, and colour tokens.
  `top`, `left`, `width`, `height`, `margin`, and `filter` are forbidden in a
  transition — each one puts the change back on the main thread.
- "Elevation" is expressed as **contrast, not shadow**: on raise, `--surface`
  steps off `--ground`, and the bounding hairline goes `--hair-2` → `--hair` →
  `--edge`. `box-shadow` remains undeclared anywhere in the system.
- Rest → raised: `translate3d(0, -2px, 0)` with the border step, `200ms`.
  A raise larger than 4px reads as a floating card and is out.
- Scroll-entry reveal is `translate3d(±32px, 24px, 0)` → `translate3d(0, 0, 0)`
  over `650ms`, triggered by the single `IntersectionObserver` in
  `page.container.ts` setting `data-in-view="true"`.
- **Never `animation-timeline: view()`.** A view() timeline samples the native
  scroll offset while Lenis interpolates the page towards it; the two disagree
  for a frame around every correction the reel makes. Scroll-bound motion is
  driven by the observer or by `ScrollPort`, and by nothing else.
- No pre-state carries `opacity: 0`. An offset element with JS disabled is
  readable; an invisible one is lost.
- `@include reduced-motion` resolves every one of these to the final state
  instantly.

## Forbidden defaults — Taste enforcement

These are rejections, checked before anything ships. They are in addition to the
Don'ts above, not a restatement of them.

- **No generic hero card.** No centred rounded panel, no avatar-above-name-above-
  role stack, no floating glass tile over a gradient. The hero is type, rules,
  and the layered portrait.
- **No system sans stack.** `system-ui`, `-apple-system`, `Segoe UI`, `Roboto`,
  and bare `Inter` are forbidden as a primary face. Display is Archivo at
  700–900 with widened `font-stretch` and negative tracking; body is IBM Plex
  Sans; labels are IBM Plex Mono. System faces appear only as the last fallback
  after a named family.
- **No flat two-tone badge lists.** Chips are transparent with a 1px `--edge`
  border and `--fg-dim` text. No filled pills, no coloured category tags, no
  radius, no second accent. Chips list a stack; they are not filters and have no
  selected state.
- **No purple/cyan gradient, anywhere.** One pigment — bronze. A gradient that
  introduces a hue the palette does not contain is a palette change, and
  `Docs/design/PALETTE.md` plus `palette.spec.ts` are where that is argued.
- **No arbitrary rounded rectangle.** Zero radius everywhere; the cursor ring at
  `50%` is the only curve in the system.
- **No card grid or project gallery.** `PRODUCT.md` records no public projects.
  A gallery would be a grid of absences.
- **No counting-up figures and no WebGL.** Both are recorded anti-references.
