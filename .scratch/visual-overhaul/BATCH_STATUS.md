# Visual Overhaul Batch Status

- [x] **Batch 1: Foundational Scale & Viewport Fluidity (W1, W2, W3)**
  - Fluid container `--maxw: min(1680px, 92vw)` and wrapper padding.
  - Fluid typography (`--t-display`, `--t-headline`, `--t-title`, `--t-lede`, `--t-body`, `--t-mono`).
  - Fluid spacing (`--s-1` through `--s-6`) and 100svh section roots.
  - Verified: `pnpm typecheck`, `pnpm test` (59/59), `pnpm a11y` (16/16).

- [x] **Batch 2: Fixed Chrome & HUD Telemetry (W4)**
  - Top-right fixed accessible theme toggle (`top: 1rem; right: 1.5rem; z-index: 50`).
  - Fixed bottom HUD (`position: fixed; bottom: 0; backdrop-filter: blur(16px)`).
  - Real-time telemetry: `SCRL 0.00`, `CRSR X Y` (rAF throttled), `SECTION nn · Name` (IntersectionObserver).
  - Verified: `pnpm typecheck`, `pnpm test` (59/59), `pnpm a11y` (16/16).

- [x] **Batch 3: Reel Stacking Deck & Direct Numbers (W5, W6)**
  - Early trigger threshold moved to 75% in `episode-focus.ts`.
  - Focused zero-height marker `#marker` at episode head for unambiguous intersection.
  - Sticky stacking deck on `.ep-head` with `backdrop-filter: blur(12px)`.
  - Expanded episode sizing to `min(70svh, 720px)`.
  - Removed `.skip` button and `skipped` state; rendered numbers directly inline.
  - Verified: `pnpm typecheck`, `pnpm test` (59/59), `pnpm a11y` (16/16).

- [x] **Batch 4: Section Layouts & Information Structure (W7, W8, W9, W10)**
  - Moved hero figures out of Hero into §02 Impact Climax grid.
  - Rebuilt Education as a structured list with 104px mono date gutter.
  - Structured placeholders: AI SDLC date rendered as styled badge `[PENDING]`.
  - Dropped "not ION work" label per owner ruling R3.
  - Moved colophon to end of §01 Reel.
  - Global copy rhythm: `hyphens: auto`, `text-wrap: pretty`, measure ~62ch.
  - §04 Contact sizing & unified row hover/focus with directional arrow.
  - Verified: `pnpm typecheck`, `pnpm test` (59/59), `pnpm a11y` (16/16).

- [x] **Batch 5: Ambient Depth, Background & Cursor Reactivity (W11, W12, W15)**
  - Fixed ambient background plane (`AmbientLayer`) with dual radial blurred mesh glows.
  - SVG `feTurbulence` grain overlay at 2.5% opacity with overlay mix-blend.
  - Subtle 3D perspective grid tilt (`perspective(1000px) rotateX/Y`) driven by single `PointerTracker` rAF loop.
  - SSR prerender-safe, constrained to prevent horizontal scroll at 320px/400px.
  - Complete defeat under `prefers-reduced-motion: reduce`.
  - Verified: `pnpm typecheck`, `pnpm test` (62/62), `pnpm a11y` (16/16).

- [x] **Batch 6: Cross-Seam Scroll Transitions (W13)**
  - Sticky section rule headers (Obermann / Juba style) with `backdrop-filter: blur(12px)`.
  - CSS scroll-driven animations (`animation-timeline: view()`) with geometry-only transforms (`translateY`, `scale`) preserving 100% WCAG contrast.
  - Accent hairline divider gradient leading edge.
  - Complete defeat under `prefers-reduced-motion: reduce`.
  - Verified: `pnpm typecheck`, `pnpm test` (62/62), `pnpm a11y` (16/16).

- [x] **Batch 7: Introductory Loader (W14)**
  - Created branded, non-blocking sequence `IntroLoader` (`app-intro-loader`).
  - Monospace telemetry counter (00% → 100%) and system initialization sequence ("SYS // INIT: RAJARSHI_AG", "STATUS: OPERATIONAL").
  - Auto-dismisses smoothly; immediately dismissed or bypassed when `prefers-reduced-motion: reduce` is active.
  - Guarded for SSR prerender (`isPlatformBrowser`).
  - Strict no-JS fallback (`html:not(.js) app-intro-loader { display: none !important; }`).
  - Verified: `pnpm typecheck`, `pnpm test` (64/64), `pnpm a11y` (16/16 across all 4 theme faces).
