---
rule: "APPEND_ONLY_IMMUTABLE"
description: >
  Rule for Antigravity, Claude Code, and all subsequent AI agents or human contributors:
  You may ONLY APPEND new information, notes, or sections to this document.
  You must NEVER remove, delete, truncate, or overwrite existing content, URLs, headings,
  likes, dislikes, or feature lists.
  To record that a feature has been completed, do not delete it; cut it through using
  markdown strikethrough (e.g. `~~feature description~~ [Implemented]`) or append a new status update.
last_updated: "2026-09-21"
contract: "append_only"
---

# Mauricio Juba
## https://mauriciojuba.com/

### Likes & Dislikes
- **Likes:**
  - The hero aesthetic: high-contrast dithered portrait paired with an organic, continuous fluid sinusoidal smoke/plasma wave field.
  - Halftone / 8x8 Bayer matrix dither texture that reads as composed graphic art rather than raw digital pixels.
  - Interactive cursor illumination: hovering or dragging across the screen creates an active light cone / spotlight that ripples across both the background and the portrait.
  - The fixed HUD displaying real-time scroll depth (`SCRL`) and live cursor coordinates (`CRSR`).
  - The theme toggle concept with responsive re-paletting.
  - Sections 02–05 aesthetic, layout rhythm, and structured content breakdown.
  - Monospace typography as a restrained secondary voice for telemetry, coordinates, and section markers (`Rubik Variable` + system mono).
- **Dislikes:**
  - Work cards feel cramped and excessively dense; needs more air, breathing room, and generous spacing.
  - Section headings consuming a full viewport by themselves without content beneath.
  - Section indicator duplicated in both header and footer (ruled: HUD in the footer only, theme toggle in the top-right corner).
  - Pure monochrome dither without theme identity (the owner specifically wanted rich brand palettes: burnished bronze and cream on dark `#0E0E0E`, deep bronze ink on light `#E1D9C1`, with full contrast flipping).

### Features to Add & Implementation Status
- ~~Dithered hero portrait resolved through an 8x8 Bayer matrix with panchromatic facial definition~~ [Implemented in `HeroDither`]
- ~~Continuous organic sinusoidal fluid wave animation in hero background (`sampleWave`)~~ [Implemented in `dither.helper.ts` & `hero-dither.component.ts`]
- ~~Interactive cursor spotlight that illuminates both the background field and the photo cutout~~ [Implemented in `hero-dither.component.ts`]
- ~~Theme-reactive dither color palettes with automatic inversion between Dark bronze and Light ink~~ [Implemented in `dither.helper.ts`]
- ~~Fixed viewport HUD displaying scroll progress (`SCRL`) and cursor X/Y coordinates (`CRSR`)~~ [Implemented in `Hud`]
- ~~Fixed theme toggle positioned in the top-right corner with sun/moon glyphs~~ [Implemented in `page.container.html`]
- ~~Monospace technical telemetry banner (`SYS // ONLINE` with pulsating accent dot)~~ [Implemented in `.hero-telemetry`]
- ~~Spacious, uncrowded work cards giving projects room to breathe compared to Juba's cramped cards~~ [Implemented in `Reel` & `EpisodeCard`]
- Extended section 02–05 interactive cards, narrative flow, and impact breakdown [In progress / Content pass]

---

# Rishabh Upadhyay
## https://www.rishabh-upadhyay.com/

### Likes & Dislikes
- **Likes:**
  - Clean, restrained animation: carries no external motion library in the bundle; the restraint and economy *is* the technique.
  - Near-monochrome discipline with purposeful, quiet visual pacing.
  - Understated clarity that puts engineering work and case studies first without distracting decorative gimmicks.
- **Dislikes:**
  - Pure stark black (`#000000`) on pure white (`#FFFFFF`) with grey-only accents (`#555555`); lacks the organic warmth found in bone/paper grounds.

### Features to Add & Implementation Status
- ~~Zero-bloat animation architecture: no heavy external animation libraries, using lightweight native CSS animations and a single throttled rAF loop~~ [Implemented across components]
- ~~Restrained headline reveal with staged per-line / per-word timing~~ [Implemented in `hero-typography` / `page.container.scss`]
- ~~Prerendered high-performance fast first paint (SSG) with zero layout shifts~~ [Implemented via `@angular/ssr`]
- Deep, narrative-driven engineering case studies focusing on decisions and trade-offs rather than tool lists [In progress / Content pass]

---

# enzo casalini
## https://www.enzo-casalini.dev/

### Likes & Dislikes
- **Likes:**
  - The tactile cursor follower: an organic trailing element that follows pointer movement with lerped inertia.
- **Dislikes:**
  - Everything else ("The cursor, and **nothing else**").
  - Implementation overhead: rejected Enzo's heavy `three.js` + WebGL setup and `#F74FA7` scene fog, which consumes hundreds of kilobytes and an entire GPU context solely for a pointer dot.

### Features to Add & Implementation Status
- ~~Lightweight lerped custom cursor follower implemented in clean CSS/TS (`transform: translate3d`) without WebGL overhead~~ [Implemented in `Cursor`]
- ~~Strict pointer gating: disabled on touch devices and coarse pointers via `(pointer: fine)`~~ [Implemented in `Cursor` & `PointerTracker`]
- Cursor hover magnetism / scale expansion when hovering interactive links and buttons [Partially implemented; can be expanded on cards]

---

# Parallel Universe
## https://paralleluniverse.com.ua/en/

### Likes & Dislikes
- **Likes:**
  - Color palette: near-black ink (`#0E0E0E`), warm off-white / bone ground (`#E1D9C1`, `#CAC5BD`, `#EBE8E2`), and warm bronze accent (`#A77D49` / `#CB9C5E`). Warmth sits in the paper, not the ink.
  - Typography scale: a hard two-tier jump rather than a smooth ramp (massive 164px+ display scale juxtaposed directly with small functional text at 20px and below; nothing in the middle).
  - Technical numbering format: bracketed section numbers `[01]`–`[07]`.
  - Butter-smooth scroll feel (driven by Lenis).
  - Seamless section-to-section reveal transitions where elements from one section transform or carry across into the next.
- **Dislikes:**
  - Heavy script footprint (full GSAP + ScrollTrigger + SplitText stack); prefer achieving equivalent smoothness and scroll transitions with lighter native methods or targeted helpers.

### Features to Add & Implementation Status
- ~~Warm bone paper ground (`#E1D9C1`) and near-black ink (`#0E0E0E`) palette tokens~~ [Implemented in `colors.scss`]
- ~~Burnished bronze accent tokens (`#CB9C5E` Dark / `#745026` Light)~~ [Implemented in `colors.scss`]
- ~~Hard two-tier type scale with high contrast between oversized display headers and tight functional monospace copy~~ [Implemented in `variables.scss`]
- ~~Bracketed section index styling `[00]`, `[01]`, etc.~~ [Implemented in `SectionRule` & episode headers]
- ~~Hardware-accelerated smooth scrolling integrated with Lenis, with graceful fallback and reduced-motion compliance~~ [Implemented in `ScrollPort`]
- Seamless scroll transitions that carry an element across the section seam (e.g., section rule hairline or index numeral morphing across sections) [Planned / W13]

---

# Obermann
## https://obermann-webdesign.de/

### Likes & Dislikes
- **Likes:**
  - The hero motion and typographic composition: overline eyebrow, oversized two-line headline with deliberate break, subline, and scroll cue.
  - The per-line staged reveal animation of the hero headline.
  - Smooth page feel built with clean modern primitives (SvelteKit + Lenis + Tailwind) without requiring WebGL.
- **Dislikes:**
  - Standard agency marketing framing; our content must strictly reflect real AI engineering systems and architectural decisions.

### Features to Add & Implementation Status
- ~~Hero typographic stack: credentials eyebrow, oversized two-line display name with break, and authoritative role subhead~~ [Implemented in `page.container.html`]
- ~~Synchronized staggered line-by-line reveal animation on page entry~~ [Implemented in `page.container.scss`]
- ~~Skip link / scroll cue guiding readers toward the work~~ [Implemented in `page.container.html`]
- Per-line clip-path mask transitions on section scroll entries [Planned refinement]

---

# Majd
## https://majd-portfolio.framer.website/

### Likes & Dislikes
- **Likes:**
  - Minimalist layout purity: generous negative space, intentional restraint, and effortless smoothness.
  - Calm, confident presentation without visual clutter or unnecessary card borders.
- **Dislikes:**
  - Framer-generated code bundle weight and lock-in; achieve the same weightless feel with lean, hand-crafted code.

### Features to Add & Implementation Status
- ~~Minimalist editorial spacing and fluid viewport-relative layout (`svh` / `vw` tokens)~~ [Implemented across stylesheets]
- ~~Cinematic introductory loader that establishes atmosphere without obstructing fast content access (`sessionStorage` gated)~~ [Implemented in `IntroLoader`]
- ~~Subtle ambient background depth layer with hairline grid and gentle cursor reactivity~~ [Implemented in `AmbientLayer`]
- ~~Flat-paper design philosophy: no arbitrary heavy shadows or plastic bevels~~ [Implemented in `DESIGN.md`]
