# Reference Sites Visual & Interaction Research

Comprehensive analysis of the 6 reference portfolios inspected on 2026-09-11 via live Chromium rendering, DOM inspection, and animation profiling.

---

## 1. Mauricio Juba (`https://mauriciojuba.com/`)
**Role:** Staff Design Engineer · AI-Native Design Systems  
**Tech Stack:** Vite, React, Tailwind CSS, Lenis, HTML5 2D Canvas

### Visual & Atmospheric Language
- **Background & Grounding:** Dark technical canvas (`#0e0e0e`) with a persistent fine SVG noise grain layer.
- **Accents:** High-contrast cyan/mint (`#c3fffc`). Interactive theme color switcher in the bottom HUD cycles accents.
- **Grid & Precision Detailing:** Fixed dashed vertical hairline rules (`dash-v`) along the viewport edges. Chamfered technical corners (`clip-chamfer`) on buttons and preview cards.

### Fixed Chrome & HUD Telemetry
- **Top Header (Fixed 56px, backdrop-blur):**
  - Brand identity (`JUBA. PORTFOLIO/2026`) on the left.
  - Section navigation links (`01/WORK`, `02/ARTICLES`, `03/LAB`, `04/ABOUT`, `05/CONTACT`) with subtle flanking micro-brackets (`<` `>`) appearing on hover.
  - Chamfered primary CTA ("GET IN TOUCH").
- **Bottom HUD (Fixed 48px, border-t):**
  - Live numeric telemetry:
    - `SCRL 0.00`: Real-time percentage scroll depth.
    - `CRSR X.Y`: Live cursor coordinate tracking.
    - Section tracker (`00 — INTRO`, updating as sections intersect).
    - Interactive theme accent chip (`THEME #c3fffc`).
    - Local timezone live clock (`--:--:-- -03`).

### Hero & Information Architecture
- **Scale:** Full viewport (`min-h-[calc(100svh-6.5rem)]`).
- **Typography:** Giant display name `MAURICIO JUBA.` spanning up to `14.8vw` via `clamp()`. Uses variable font weights (`Rubik Variable`, `wght 320` to `900`) that modulate dynamically on hover/scroll.
- **Eyebrow & Pills:** Upper-level role tags (`STAFF DESIGN ENGINEER`, `10+ YEARS SHIPPING SYSTEMS`, `BASED IN SÃO PAULO`, `OPEN TO RELOCATION`).
- **Scroll Cue:** Pinned bottom-right blinking cursor indicator (`▼ SCROLL`).

### Section Transitions & Stacking Card Seam (`fw-deck-track`)
- **Marquee Seam:** Hero flows directly into a full-bleed company logo ticker (`IBM`, `Dell`, `Audi`, `Santander`, `VW`).
- **Deck Stacking Mechanic:** The work section spans a `295svh` scroll track with a sticky container at `top: 64px`.
  - As the user scrolls, **Card 1 pins at the top**.
  - **Card 2 slides up over Card 1 from below**, casting a deep drop-shadow and cinema-corner chamfer.
  - Card 3 stacks over Card 2.
  - Each card is a full widescreen panel: impact metrics on the left (`8M+ CUSTOMERS`, `4.7 APP STORE`), cinema screenshot or interactive SVG canvas on the right.

---

## 2. Obermann Web Design (`https://obermann-webdesign.de/`)
**Role:** High-End Web Design & Creative Development  
**Tech Stack:** SvelteKit, Tailwind CSS, Lenis, WebGL2

### Visual & Atmospheric Language
- **Color & Ambience:** Dark luxury palette (`#0e0b0d`).
- **Ambient Gradient Mesh:** Fixed multi-stop radial and linear gradients (`#c6147f` to `#33044A`) blurred heavily through a full-screen `backdrop-blur-[75px]` layer, shifting opacity across scroll phases.

### Hero Structure & Typography
- **Overline:** Uppercase thin mono (`Schluss mit Durchschnitt`).
- **Two-Line Break Headline:** Oversized headline split intentionally across two lines:
  ```
  Deine Webseite
  kann mehr
  ```
- **Reveal Motion:** SplitText per-line mask slide-in on page entry.
- **CTAs:** High-glow button (`shadow-button-glow`) paired with a pill cue (`scroll to explore`) with flanking chevron arrows.

### Cross-Seam Motion & Transitions
- **Sticky Zoom Reveal:** Leaving the hero, the next section's headline (`Überzeug dich selbst`) does not scroll in normally. It is locked in a `sticky top-0 h-[100vh]` container and scales up smoothly from `scale(0)` to `scale(1)` based on scroll distance before releasing into document flow.
- **Card Hover Physics:** Project cards at `aspect-[1.87]` feature magnetic hover tilt, a translucent cursor follower pill (`glass-border size-16`), and an ambient glow that blooms to 3x brightness behind the card.

---

## 3. Parallel Universe (`https://paralleluniverse.com.ua/en/`)
**Role:** Sculptural Art Project  
**Tech Stack:** WordPress, GSAP, ScrollTrigger, Lenis

### Visual Language
- **Atmosphere:** Steampunk celestial dark theme (`#0e0e0e`) with bone/parchment typography (`#e1d9c1`).
- **Header Sound Switcher:** Ambient audio toggle with live animating waveform bars.

### Introductory Loader Experience
- **Mechanical Gear Clockwork:** Interlocking rotating brass gears (`.preload`) greet the visitor.
- **Interactive Arrival:** An animated circular SVG progress line traces around the central gear, terminating on an interactive button: `ENTER THE UNIVERSE`.
- **Dismissal:** Clicking smoothly dissolves the loader curtain into the hero.

### Cross-Seam Portal Transitions
- Section boundaries are linked via circular and architectural portal masks with looping ambient video textures that scale and expand on scroll.

---

## 4. Majd (`https://majd-portfolio.framer.website/`)
**Role:** Software Engineer & Framer Creator  
**Tech Stack:** Framer, React, Framer Motion, Lenis

### Visual Language & Scale
- **Editorial Minimalism:** Warm linen background (`#FAF7F3`) with sharp black `Archivo` typography.
- **Massive Display Title:** `SOFTWARE ENGINEER` displayed at `174px`, stretching completely across the screen with zero wasted margins.

### Section Transitions & Element Morphing
- **Header Morph on Scroll:** The 174px hero title remains pinned through the first `100vh` of scroll, gradually scaling down and fading to 30% opacity as the bio card (`Hey! I am Majd...`) slides upward to overlap it.
- **3D Card Perspective:** Cards use native CSS 3D perspective transforms (`matrix3d`), responding to scroll velocity and viewport position.

---

## 5. Rishabh Upadhyay (`https://www.rishabh-upadhyay.com/`)
**Role:** AI & Blockchain Engineer  
**Tech Stack:** Next.js, React, Three.js (WebGL2), Tailwind CSS

### Visual Language & Restraint
- **Stark Technical Aesthetic:** Pure pitch black (`#000000`) and high-contrast white monospace type (`Oxanium`).
- **Zero Decorative Fluff:** No gradients, no pastel glows. Pure engineering precision.

### Interactive Navigation Scrubber
- **Left-Edge Vertical Scrubber:** Floating interactive track (`w-12 h-64`) with tick markers (`0%`, `25%`, `50%`, `75%`) and a draggable thumb that scrubs through sections.
- **Section Transition:** Section panels slide horizontally as the central 3D model rotates to align with the active section.

---

## 6. Enzo Casalini (`https://www.enzo-casalini.dev/`)
**Role:** Creative Front-End Developer  
**Tech Stack:** React, Three.js (WebGL2), GSAP

### Visual Language & Cursor Dynamics
- **Atmosphere:** Dark space (`#070707`) with neon magenta fog (`#F74FA7`).
- **Velocity-Deformed Cursor:** Cursor dot elongates into an elliptical teardrop vector during rapid mouse movement and snaps back to a circular reticle at rest.
- **Interactive Light Field:** Ambient particle mesh reacts dynamically to mouse coordinates.
