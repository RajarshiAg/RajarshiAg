# Layout spec: the locked Framer design

This design was locked on 2026-12-31. Text for every scene is in `scenes.json`, overviews of every scene at each size are in `stills/`, motion is in `journey-motion-notes.md`, and the working code is in `source/`. Checked against Framer: all six code files match by checksum, and so does all scene text.

Values below read desktop / tablet / phone. One value means it is the same everywhere.

## Sizes
- Desktop from 1200px (design width 1200), tablet 810 to 1199 (design width 810), phone below 810 (design width 390). Each scene is one screen tall; stills are 800px tall.

## Colours
- Background #0E0E0E. Paper #EDE7D6 (headlines, beats). Paper Dim #A29A87 (evidence, figure labels, footer). Bronze Light #CB9C5E (roles, figure values, lines, main button).

## Fonts
- Outfit for everything except the name, which is Dancing Script. Picture labels use a monospace font set in GrainField.tsx.

## Frame of each scene
- Pin: sticky, full width, 100vh, flex row. Side padding 90 / 60 / 24px. Phone bottom padding 64px, and text sits at the bottom. Desktop and tablet centre the text vertically.
- Text column: width 42% / 50% / 100%, max 560px, items stacked from the left. `textSide` in scenes.json says left or right on desktop and tablet; the picture takes the other side. On phone the picture is always on top.
- Column gap: beliefs and contact 26 / 18 / 14px, episodes 22 / 18 / 14px, proof and about 24 / 18 / 14px.

## Text styles
| Text | Size | Weight | Line height | Letter spacing | Colour |
|---|---|---|---|---|---|
| Name (h1, Dancing Script) | 164 / 104 / 84 | 700 | 0.95 | -0.01em | Paper |
| Landing title | 32 / 26 / 24 | 600 | 1.15 | -0.025em | Bronze Light |
| Other titles | 19 / 17 / 15 | 500 | 1.4 | -0.01em | Paper |
| Subhead | 19 / 17 / 15 | 400 | 1.4 | -0.01em | Paper / Paper / Paper Dim |
| Belief headline (h2) | 56 / 40 / 34 | 500 | 1.05 / 1.06 / 1.06 | -0.035em / -0.03em / -0.03em | Paper |
| Title card (h2), "What I did" | 120 / 78 / 64 | 500 | 1.06 | -0.03em | Paper |
| Title card (h2), "The impact" | 120 / 78 / 54 | 500 | 1.06 | -0.03em | Paper |
| Episode headline (h3) | 44 / 32 / 28 | 500 | 1.05 / 1.06 / 1.06 | -0.03em | Paper |
| Proof headline (h3) | 48 / 36 / 30 | 500 | 1.05 / 1.06 / 1.06 | -0.03em | Paper |
| About headline (h3) | 48 / 36 / 26 | 500 | 1.05 / 1.06 / 1.06 | -0.03em | Paper |
| Contact headline (h2) | 56 / 44 / 44 | 500 | 1.05 | -0.035em | Paper |
| Role (h2) | 17 / 16 / 15 | 500 | 1.4 | -0.01em | Bronze Light |
| Belief evidence | 20 / 17 / 17 | 400 | 1.4 | -0.01em | Paper Dim |
| Proof evidence | 18 / 17 / 16 | 400 | 1.4 | -0.01em | Paper Dim |
| About evidence | 18 / 17 / 15 | 400 | 1.4 | -0.01em | Paper Dim |
| About learning line | 18 / 17 / 15 | 400 | 1.4 | -0.01em | Paper |
| Episode beats | 18 / 16 / 15 | 400 | 1.4 / 1.4 / 1.38 (funds 1.4) | -0.01em | Paper |
| Figure value | 32 / 26 / 24 | 500 | 1.1 | -0.03em | Bronze Light |
| Figure label | 14 / 14 / 13 | 400 | 1.4 / 1.4 / 1.3 (proof, about and "70 / 20 / 10" 1.4) | -0.01em | Paper Dim |
| Contact words | 20 / 18 / 18 | 500 | 1.4 | -0.01em | Paper |
| Footer | 13 | 400 | 1.4 | 0 | Paper Dim |

## Special cases
- Landing: text column 60% / 60% / 100%, max 720px, gap 30 / 30 / 18px, title group gap 10px. Text sits at the bottom with 104 / 104 / 64px below it.
- Title cards: text centred. "What I did" column max 560px, "The impact" column max 900px so it stays on one line. No phone bottom padding.
- Figures: a row of equal columns, gap 28 / 20 / 28px; 6px between value and label.
- About buttons: see JourneyActions.tsx. 48px tall, square corners, 12px gap. Main one filled Bronze Light with #0E0E0E text, the other outlined.
- Contact words: one wrapping row, gap 14px 28px / 10px 18px / 10px 18px.
- Footer: fixed at the bottom, 44px tall, side padding as the pin, a 1px Bronze Light progress line, then the chapter name (`name` in scenes.json).
- Menu: JourneyNav.tsx. Fixed, on top (z-index 10).

## Text timing
Progress t runs 0 to 1 inside each scene. Exact curves are in Journey.tsx. Which one each text uses:
- Headline words light up one by one: beliefs 0.08 to 0.48, episodes 0.08 to 0.27, title cards 0.1 to 0.4, proof and about 0.08 to 0.4.
- Role `withRole`, evidence `withEvidence`, beats `withBeat1` to `withBeat3`, learning line `withBeat3`, figures and buttons `withFigures`, column `withColumn`, contact `withFinaleText`.
- Scroll length: hero 120vh, belief and proof 150vh, title 120vh, episode and about 210vh, contact 90vh.

## For the build
- Portrait: `public/portrait-grain.webp`, made from `Docs/reference/photos/photo-cutout.png`, the same image Framer uses.
- Sections have `pointer-events: none` so they do not cover each other. Links and buttons must set `pointer-events: auto`.
- `stillAt` in scenes.json is the t shown in the `stills/` pictures.
