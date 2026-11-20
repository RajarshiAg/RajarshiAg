# Visual direction research

Extracted from the six reference sites' actual stylesheets and bundles, not
from rendered text. Recorded so the build has sources rather than adjectives.

## What the references converge on

**Near-black ink, warm off-white ground.** Two independently-built sites land on
the *identical* ink value:

| Site | Ink | Ground | Accent |
| --- | --- | --- | --- |
| Parallel Universe | `#0E0E0E` | `#E1D9C1` bone, `#CAC5BD` secondary, `#EBE8E2` | `#A77D49` bronze |
| Mauricio Juba | `#0E0E0E` | `#ECE9E4` warm off-white | `#C3FFFC` pale cyan |
| Rishabh Upadhyay | `#000000` | `#FFFFFF` | none — `#555555` grey only |

Not one of the liked sites uses a pure-white ground or a saturated brand colour.
The warmth sits in the paper, not the ink. That is the palette direction.

**Smooth scroll, near-universally.** Lenis appears in 4 of 6 (Obermann, Majd,
Parallel Universe, and Juba's scroll HUD). Parallel Universe adds the full
GSAP + ScrollTrigger + SplitText stack. This is the single biggest contributor
to the "smoothness" the owner keeps naming across three separate sites.

**Monospace as a second voice.** Juba pairs `Rubik Variable` with a UI-monospace
stack for the HUD, section numbers, and coordinates. Parallel Universe brackets
its work numbers `[01]`–`[07]`. The technical register is carried by a mono
face used *small*, never by the display face.

## Typography found

| Site | Display | Text |
| --- | --- | --- |
| Parallel Universe | `Bounded` (variable, geometric) | `Haval` |
| Enzo Casalini | `Clash Display Bold` | `Switzer` / `Switzer Variable` |
| Juba | `Rubik Variable` | same, + system mono |
| Majd | `Inter` | `Inter` |

Parallel Universe's type scale — the one whose typography the owner named —
is a **hard two-tier jump**, not a smooth ramp: display at 164px, then
64 / 40 / 32 / 24, and everything functional at 20 / 18 / 16 / 14 / 12 / 10.
Nothing lives in the middle. That gap is what makes it feel composed.

## Motion, per reference

- **Obermann** (hero motion he wants): SvelteKit + Lenis + Tailwind. Hero is a
  conventional stack — overline, oversized two-line headline with a deliberate
  break, subline, CTA, scroll cue. The line break is the setup for a per-line
  reveal. No WebGL.
- **Enzo Casalini** (cursor he wants): `three.js` + WebGL, with a scene fog
  colour of `#F74FA7`. This is a shader-driven cursor. **We should not copy the
  implementation** — it costs hundreds of KB and a GPU context for a pointer
  effect. A lerped `transform: translate3d` trailing element reproduces the
  feel in ~30 lines. Gate on `(pointer: fine)`.
- **Rishabh Upadhyay** (clean animation): Next.js, near-monochrome, no motion
  library in the bundle — the restraint *is* the technique.

## Owner's explicit likes and dislikes

Likes: Juba's hero · Juba's theme toggle · Juba's `SCRL` / `CRSR` footer
coordinates · Juba's sections 02–05 · Obermann's hero motion · Majd's
minimalism and smoothness · Parallel Universe's colour and typography ·
Enzo's cursor (nothing else) · Rishabh's clean animation.

Dislikes: **section headings consuming a full viewport** · Juba's work cards
feel cramped · **current-section indicator duplicated in header and footer** —
pick one surface, and the footer is the one he likes.

## Consequences for this build

1. The scroll HUD lives in the **footer only**. The header does not repeat it.
2. Section headings are set at the top of the scale but must not own a screen
   by themselves — they share the viewport with the content beneath them.
3. Work cards get more air than Juba's. Fewer per row before density.
4. Any smooth-scroll or cursor work must honour `prefers-reduced-motion` and
   must not break keyboard focus or native scrolling — a standing repository
   requirement, and non-negotiable given the site is itself a work sample.
