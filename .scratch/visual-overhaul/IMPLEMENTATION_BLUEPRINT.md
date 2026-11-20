# Implementation Blueprint — Portfolio Visual Overhaul

Derived from owner rulings, contract specifications (`BRIEF.md`, `DIRECTION.md`), and the live visual research of the 6 reference sites recorded in `REFERENCE_RESEARCH.md`.

---

## 1. Non-Negotiables & Ground Rules

1. **Rule Zero — Owner has final authority:** Instructions from the owner override previous documents (`BRIEF.md`, `DIRECTION.md`). Do not block or re-litigate decisions.
2. **Structured Placeholders Always (Never a gap, never an invention):**
   - Never invent dates, clients, or metrics.
   - Any missing content (e.g. AI SDLC date) must render as a visible, styled placeholder in its proper slot (`pending`, real typography, real spacing). Never collapse or hide the slot.
3. **Strict Accessibility (WCAG 2.2 AA):**
   - Zero AXE violations across all four theme faces (`pnpm a11y`).
   - Every text-over-gradient/background must pass contrast checks.
4. **Motion Fallbacks:**
   - Full defeat under `prefers-reduced-motion: reduce`.
   - Native keyboard navigation and focus management remain intact.
5. **Scroll Authority:**
   - Lenis owns scroll through `ScrollPort`. Direct calls to `window.scrollTo` or `scrollIntoView` are strictly forbidden.

---

## 2. The 7 Implementation Batches

### Batch 1: Foundational Scale & Viewport Fluidity (W1, W2, W3)
- **W1 (Horizontal Scale):**
  - Replace hard `--maxw: 1120px` in `src/styles.scss` with fluid container: `--maxw: min(1680px, 92vw)`.
  - Fluid wrapper padding: `padding-inline: clamp(20px, 3.5vw, 64px)`.
  - Constrain body prose with `ch` measure (`max-width: 65ch`), allowing grids, reels, and HUD to occupy full landscape width.
- **W2 (Viewport-Relative Fluid Typography & Spacing):**
  - Introduce fluid scale tokens in `:root`:
    - `--t-display`: `clamp(3.5rem, 1rem + 10vw, 9.5rem)` (inspired by Majd & Juba).
    - `--t-headline`: `clamp(2.25rem, 0.8rem + 4.5vw, 4.5rem)`.
    - `--t-title`: `clamp(1.5rem, 0.5rem + 2.5vw, 2.75rem)`.
    - `--t-lede`: `clamp(1.125rem, 0.2rem + 1.2vw, 1.5rem)`.
    - `--t-body`: `clamp(1rem, 0.1rem + 0.9vw, 1.125rem)` (min 16px).
    - `--t-mono`: `clamp(0.75rem, 0.05rem + 0.6vw, 0.875rem)`.
  - Fluid rhythm tokens: `--s-1` through `--s-6` and `svh`-based section spacing.
- **W3 (Section Sizing & Viewport Fill):**
  - Hero `min-height: 100svh` with vertical flex distribution.
  - Next section rule visible right at the bottom edge as a natural scroll cue.
  - Section roots set to `min-height: 100svh`.

### Batch 2: Fixed Chrome & HUD Telemetry (W4)
- **Top-Right Fixed Theme Toggle:**
  - Decouple theme switch from footer. Mount as a fixed, accessible control at top-right (`top: 1rem; right: 1.5rem; z-index: 50`).
  - Persist 3-state behavior (light / dark / system). Ensure no collision with focus-visible skip link.
- **Fixed Bottom HUD (`src/app/ui/hud.*`):**
  - Fix to bottom of viewport (`position: fixed; bottom: 0; left: 0; right: 0; z-index: 40`).
  - Add matching bottom padding on page container so content is never obscured.
  - Display fields (Juba-style precision):
    - `SCRL 0.00`: Scroll progress via `ScrollPort`.
    - `CRSR X Y`: Pointer coordinates via single throttled `requestAnimationFrame` listener (gated on `pointer: fine`).
    - `SECTION nn · Name`: Track active section in real-time.

### Batch 3: Reel Stacking Deck & Direct Numbers (W5, W6)
- **W5 (Early Trigger Line & Stacking Behavior):**
  - Move trigger threshold in `episode-focus.ts` down to `70–80%` of viewport height so cards open as their head enters view.
  - Observe a zero-height marker at the card head rather than the entire card body.
  - Apply sticky stacking mechanics (`fw-deck-sticky` pattern): open card remains anchored while scrolling down reveals content smoothly.
- **W6 (Direct Metric Tiles — Delete "Skip to numbers"):**
  - Delete `.skip` button, `skip()` action, and `skipped` state.
  - Render metric tiles inline inside the open episode. Eliminates the feedback loop and scroll jump.
  - Contract update: BRIEF §5 & §6 updated to 2-state reel (collapsed / open).

### Batch 4: Section Layouts & Information Structure (W7, W8, W9, W10)
- **W7 (§02 Impact Climax):**
  - Remove redundant metrics from Hero. Move numeric climax to §02 Impact.
  - Render display-scale figures: `31 → 3.1 min` analyst time per item ("human analyst time only" condition mandatory), triage LLMs, and spend governance.
- **W8 (Consistent Date-Gutter Format & Structured Placeholders):**
  - Reconcile 4 disparate formats into 1 unified format matching the Reel's episode head:
    - Fixed mono date gutter on the left (`104px` mono).
    - Clear title and organization/institution.
    - Role/credential eyebrow.
  - Apply across Experience, Further Work, and Education.
  - Rebuild Education from prose into structured items.
  - Structured placeholders: AI SDLC date rendered as styled placeholder tag `[PENDING]`.
  - Update label: drop "not ION work" per owner ruling R3.
  - Move colophon from §03 to end of §01.
- **W9 (Copy Alignment & Rhythm):**
  - Apply global typographic measure and hyphenation: `hyphens: auto`, `text-wrap: pretty`, measure capped at `~62ch`.
- **W10 (§04 Contact Sizing & Cohesive Hover):**
  - Balance sizing of contact rows. Hover and focus-visible animate entire row as a single unit (label + address + arrow).

### Batch 5: Ambient Depth, Background & Cursor Reactivity (W11, W12, W15)
- **W11 & W15 (Unified Ambient Background Layer):**
  - Fixed full-bleed backdrop behind content (`z-index: -10; pointer-events: none`).
  - Ultra-fine SVG `feTurbulence` noise layer.
  - Dual radial gradient meshes (Obermann/Juba style) using theme tokens (`--ground`, `--accent`) with `backdrop-blur`.
  - Single `requestAnimationFrame` loop shared between HUD `CRSR`, follower ring, and subtle ambient light origin shift.
- **W12 (CSS 3D Depth without WebGL):**
  - Composited CSS 3D transforms (`perspective: 1000px`, `translate3d`, `rotate3d`).
  - Parallax depth planes: background at 0.15x, hairlines/grid at 0.5x, cards at 1.0x.
  - 60fps compositor performance guarantee; flat media query under `prefers-reduced-motion`.

### Batch 6: Cross-Seam Scroll Transitions (W13)
- Native CSS scroll-driven animations (`animation-timeline: view()` / `scroll()`) or view transitions at section boundaries.
- Section header sticky scale/pin (Obermann style) and continuous hairline dividers.
- Guaranteed present at rest for SSR, search bots, and reduced-motion visitors.

### Batch 7: Introductory Loader (W14)
- Lightweight branded entry sequence inspired by Parallel Universe.
- Prerender-safe (never gates rendered DOM), runs once per session (`sessionStorage`), bypassed completely under `prefers-reduced-motion`.
- Hard ceiling duration (max 1.2s), non-focus-trapping.

---

## 3. Verification & Quality Gates

Run after each batch:
```bash
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"; nvm use 24.20.0
pnpm typecheck    # 3 projects: app, spec, a11y
pnpm test         # Vitest unit suite
pnpm a11y         # Playwright WCAG 2.2 AA multi-theme test
pnpm build        # Angular SSR + prerender build
```
