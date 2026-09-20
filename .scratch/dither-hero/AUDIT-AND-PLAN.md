# Dither Hero — Audit, Architecture Analysis, and Execution Plan

> **Context**: Transitioning hero implementation from Claude's prototype to a high-craft, theme-aware dither hero inspired by [mauriciojuba.com](https://mauriciojuba.com/).

---

## 1. Executive Summary & Problem Statement

The goal is to implement a high-craft hero background featuring a portrait of Rajarshi embedded in an organic, animated fluid/plasma wave texture with hardware-scaled ordered dithering.

A visual and technical inspection of **mauriciojuba.com** revealed the exact mechanics of Juba's hero:
1. **Low-resolution canvas scaled via CSS**: Canvas rendered at `1/6` resolution and upscaled using `[image-rendering: pixelated]`.
2. **Direct buffer manipulation**: Direct byte manipulation on `ImageData.data` and a single `ctx.putImageData()` call per frame — zero `ctx.fillRect()` loops.
3. **Continuous organic plasma motion**: Multi-octave sinusoidal wave formulas creating rolling fluid grain rather than drifting spotlight balls.
4. **8x8 Bayer matrix + spatial hash noise**: A hybrid dither combining structured Bayer thresholds with deterministic pseudo-random coordinate noise for a rich, filmic texture.
5. **Dynamic range percentile stretching**: Sorting portrait luminances to find the 45th and 97th percentiles to ensure facial features remain sharp and recognizable under 4-tone quantization.
6. **Clean transparent cutout**: Isolated subject on transparent background positioned on the right half of the hero, leaving ample negative space for typography.

---

## 2. Audit of Claude's Mistakes and Gaps

| Area | Claude's Implementation | Mauricio Juba's Reference | Required Fix |
| :--- | :--- | :--- | :--- |
| **Canvas Resolution & Blitting** | Screen size × DPR, drawing thousands of individual `ctx.fillRect()` calls per frame. Severe CPU/GPU bottleneck and dropped frames. | Sized to `width / 6` by `height / 6`, writes to typed `ImageData` array and calls `putImageData()` once. Scaled by GPU via CSS `image-rendering: pixelated`. | Rewrite canvas engine to 1/6th scale buffer + `putImageData`. |
| **Motion & Texture** | 4 drifting radial gradient light blobs (`paintLight`) drawn onto an offscreen canvas with `lighter`/`multiply` blend modes. Looked like bouncing spotlights. | Multi-octave sinusoidal fluid wave equations: `sin(col + sin(row + t)) + cos(row + cos(col - t))`. Looks like flowing liquid smoke/plasma. | Implement sinusoidal wave algorithm with cursor radial influence. |
| **Photo Processing** | Runtime luminance keying (`lo = 0.72, hi = 0.88`) that shredded non-white backgrounds and failed to cleanly isolate hair/shoulders. | Pre-rendered transparent cutout (`photoCutout.webp`). | Prepare clean transparent cutout PNG/WebP with soft torso fade. |
| **Photo Quality & Clipart** | Pasted a clipart "AI circuit brain" into `public/photo.jpg` with a smudged white background. | Clean, authentic portrait on right side without any cheesy graphics. | Replace with clean headshot cutout. |
| **Visual Centerpiece Collision** | Left `<app-hero-centerpiece />` mounted in `page.container.html`, drawing a radar widget and reticle over the portrait. | Negative space on left, portrait cleanly isolated on right. | Remove `<app-hero-centerpiece />` from hero layout. |
| **Contrast & Definition** | No contrast stretching. Rajarshi's face and glasses turned into a faint, muddy grey smudge. | Percentile sorting (45th and 97th percentile) + power curve (`Math.pow(norm, 0.85)`). Crisp facial definition. | Implement percentile contrast normalization. |
| **Theme Adaptation** | Ground color stayed dark when switching to light mode; dither colors broke. Test failed in `dither.helper.spec.ts`. | Single hardcoded dark palette. | Build reactive theme palette: flip dark ground/light dots in dark mode to parchment ground/deep bronze dots in light mode. |

---

## 3. Approved User Decisions (2026-09-20 Alignment)

1. **Cutout Asset**:
   - The user will prompt NanoBanana to generate a clean PNG cutout of `public/photo with lighting change.png` (with specular shine on nose/forehead reduced, black border removed, transparent background, and soft torso fade) and drop it into `public/photo-cutout.png`.
   - In the interim, an automated temporary cutout will be extracted from `public/photo with lighting change.png` so the pipeline is fully operational immediately.
2. **Brand Bronze Tonal Ramp**:
   - The dither matrix will use a custom 4-level branded palette rather than Juba's cold greyscale, dynamically tracking `ThemeService.mode`.
   - **Dark Mode**: `--ground` (`#0e0e0e`) → muted bronze (`#4a3a2a`) → warm bronze (`#8a6840`) → golden bronze accent (`#cb9c5e`) → parchment ink highlight (`#ede7d6`).
   - **Light Mode**: `--ground` (`#e1d9c1`) → warm parchment shadow (`#baa888`) → medium bronze (`#8f6b40`) → deep bronze accent (`#745026`) → deep ink highlight (`#0e0e0e`).
3. **Hero Composition & Centerpiece**:
   - `<app-hero-centerpiece />` will be completely removed from the hero. The hero will be clean and spacious: dominant typography on the left (`RAJARSHI AGARWAL` / `AI Systems Architect`), and the dithered portrait with organic wave field on the right.

---

## 4. Step-by-Step Implementation Plan

```
[Phase 1: Asset Pipeline]
  ├── Create temporary cutout of `public/photo with lighting change.png` -> `public/photo-cutout.png`
  └── Wire up path so when user drops NanoBanana image into `public/photo-cutout.png`, it loads automatically

[Phase 2: Dither Engine Helper (`dither.helper.ts`)]
  ├── 8x8 Bayer matrix threshold constants
  ├── Spatial coordinate integer hash `coordHash(col, row)`
  ├── Sinusoidal fluid wave generator `sampleWave(col, row, time, cursor)`
  ├── Percentile contrast normalizer (45th & 97th percentile sorting + 0.85 power curve)
  ├── Dual-theme palette builder derived from computed CSS variables (`--ground`, `--accent`, `--fg`)
  └── Fix unit tests in `dither.helper.spec.ts`

[Phase 3: Component Rebuild (`hero-dither.component.ts`)]
  ├── Scale = 6 low-res canvas with `[image-rendering: pixelated]`
  ├── Double-buffered or direct `ImageData` typed array blitting via `ctx.putImageData`
  ├── Background ambient wave field + right-anchored portrait layer with wave rippling through
  ├── Pointer tracking via `PointerTracker` with smooth damping
  ├── Theme-reactive re-palette effect (reacts to `ThemeService.mode` instantly)
  └── Pause rAF when out of viewport via `IntersectionObserver` / reduced motion check

[Phase 4: Template & CSS Cleanliness (`page.container.*`)]
  ├── Remove `<app-hero-centerpiece />` from `page.container.html` and imports
  ├── Remove obsolete centerpiece CSS and references in `page.container.scss`
  ├── Remove orphaned `hero-vector-3d` files and temp files
  └── Run full verification: `npm run build` and `npm test`
```

---

## 5. Completed Resolution & Verification (2026-09-20)

### Issue 1: White shirt too visible, face invisible (black hole)
- **Root Cause**: In `public/photo-cutout.png`, the white collared shirt covered 61% of the portrait area with luminance ~0.88–0.98. The global percentile normalizer mapped the 45th percentile to ~0.72. Because facial skin has an average luminance of 0.53, the entire face mapped below zero and was clamped to `0.0` (pure dark ground `#0e0e0e`).
- **Fix (`normalizePortraitLuminance`)**:
  1. Calculated percentiles (`p10 = 0.10, p94 = 0.74`) strictly from the **head/face region** (`relY in [0.14, 0.52]`).
  2. Applied an S-curve to face pixels so skin highlights peak at Level 3 cream (`#ede7d6`) while midtones (cheeks, forehead) map to rich golden bronze (`#cb9c5e` / Level 2 and Level 1).
  3. Smoothly transitioned (`relY in [0.50, 0.60]`) into the torso, subduing the white shirt to a warm bronze midtone (~0.30) that dissolves downwards towards the bottom of the hero stage.

### Issue 2: Image felt too detailed
- **Fix**: Increased `CELL` from `6` to `8`. At `CELL = 8`, the canvas buffer is sized to 180×113 on a 1440×900 viewport. This eliminates micro-pore photographic noise and creates bold, chunky retro-futuristic dither dots that match Mauricio Juba's aesthetic while keeping facial contours and glasses crisp.

### Issue 3: Dual-Theme Dynamic Inversion
- In **Dark Mode**: Background is `#0e0e0e`. Subject glows in bronze and cream highlights with subtle bronze shirt midtones.
- In **Light Mode**: Background is `#e1d9c1`. Subject hair, glasses frames, pupils, and tie render in dark ink (`#0e0e0e`). The white shirt and face highlights blend cleanly into warm parchment with zero dark borders or smear.
- Re-paletting is reactive via Angular signals and `ThemeService.mode`.

### Verification
- **Unit Tests**: `npm test -- --watch=false` passes 20/20 test files, 106/106 tests.
- **Production Build**: `npm run build` generates SSR server and static prerendered bundles with 0 errors.
- **Visual Validation**: Verified across Dark and Light modes on live viewport (screenshots captured in `/tmp/hero_actual_dark.png` and `/tmp/hero_actual_light.png`).

---

## 6. Refinements from User Feedback (2026-09-20 Iteration 2)

### Problems Identified
1. **Face over-exposed / overtuned**: The previous curve pushed face pixels into Level 3 cream (`#ede7d6`), creating an over-exposed bright mask that lost facial likeness and contrast.
2. **Shirt too dark / floating head**: The shirt was subdued to `~0.20`, rendering the torso invisible and making the head appear cut off from the body.
3. **Wave not hitting face & cursor effect dead on photo**: `Ve` reached 1.0 across the portrait, which multiplied `wave` and `cursorLight` by `(1 - Ve) = 0`, completely killing the wave motion and cursor interactivity over the entire photo.
4. **Bronze in dark mode too bright**: Golden bronze and parchment highlights felt too light and high-key.

### Solutions Implemented
1. **Dark Burnished Bronze Palette**:
   - Level 0: `[34, 25, 16]` (deep shadow bronze)
   - Level 1: `[68, 50, 30]` (warm bronze midtone)
   - Level 2: `[116, 84, 48]` (rich dark bronze)
   - Level 3: `[168, 126, 78]` (subdued burnished bronze highlight — no white/cream blowout)
2. **Visible Torso Structure**:
   - Mapped shirt to a solid midtone (`0.42 + raw * 0.14`), clearly connecting the neck, collar, and shoulders to the head.
   - Preserved dark tie contrast (`0.16 + raw * 0.22`) against the shirt.
3. **Wave Ripples & Cursor Illumination on Portrait**:
   - In `renderFrame`, portrait tone is actively modulated by the wave (`(wave - 0.18) * 0.35`) and cursor (`cursorLight * 0.50`).
   - The fluid plasma wave now washes continuously across the face and shirt.
   - Hovering the mouse over the face and shirt illuminates the photo interactively with warm bronze.
4. **Calibrated Facial Contrast**:
   - Scaled face curve to `0.76` with `gamma = 1.15`, keeping eye sockets, pupils, and glasses frames crisp and dark while cheeks, nose bridge, and brow have authentic 3D depth.
