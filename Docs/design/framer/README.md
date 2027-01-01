# The locked design

The site is built from this folder. It was locked on 2026-12-31 and it wins over every older document in the repo, including `BRIEF.md`, `DIRECTION.md`, `DESIGN.md` and the mocks.

| File | What it holds |
|---|---|
| `layout-spec.md` | Sizes, fonts, colours, spacing and text timing on desktop, tablet and phone |
| `scenes.json` | Every word on the page, scene by scene |
| `journey-motion-notes.md` | How the page moves |
| `stills/` | All 22 scenes at each size |
| `source/` | The prototype's code. Reference only, nothing imports it |

## Binding points

- One dark theme. There is no light theme and no theme switch.
- Text is copied word for word from `scenes.json`. No other figures, no project dates, no future plans.
- Every picture is a pure function of scroll, so scrolling back plays it backwards.
- Native scrolling. Nothing may take over the wheel or the finger.
- Without JavaScript or with reduced motion, every word is still there to read.

## Later changes from Raj

### The landing hero

Raj, 2026-12-31: the portrait's look was tuned by hand over many trials and wins
over the Framer version. Every size keeps the original site's grains, dither,
film noise, bronzes, face contrast and drifting wave (commit `d6a8cbc`). The dials
are in `src/app/film/hero-look.film.ts`.

Below 1200px, the portrait and the text sit where this design puts them, which Raj
prefers. From 1200px up, the layout is the original site's. The small text is
cream instead of grey so that it reads over bright grains. Do not darken the face
to make text readable. The contact scene shows the same portrait.

### Phones and reading holds

Raj, 2026-12-31, after trying the site on a phone:

- Every scene holds its text still for a stretch of scroll while the picture keeps
  moving. Lengths are in `src/app/content/scene-timing.content.ts`.
- A scene's text arrives and leaves as one block, on every screen size. This replaces the
  word-by-word headlines and the staggered beats of the Framer version.
- On a phone each picture fills the room above its text, in grains sized to the
  picture. Episodes use smaller type there so that all their text fits at once. No grain
  shows behind chapter text.
- Scenes take about a quarter less scroll than at first, so the animation plays faster.
- Pictures use much finer grains than the Framer version, on every screen size, and
  fast scrolling blows them about less, so they stay sharp in motion. The dials are
  at the top of `src/app/film/picture-grain.film.ts` and `field.film.ts`. The hero
  portrait keeps its own grain size on desktop and tablet. On phones its grains are a third
  of that size (`phoneCellSize` in `hero-look.film.ts`), so the face is recognisable.
- Auction classification shows whole pages passing three checks.
- Autoplay is a small figure made of grains. It stands and waves, and walks while the page
  scrolls by itself. The ring around it is the road covered so far. It leaves the scene it is
  pressed in straight away, then goes at a reading pace. Any scroll, touch or click takes over.

### Two pages

Raj, 2027-01-01, after trying a demo in Framer (`landing-demo/`):

- `/` is a short page of eight scenes that plays itself in under 90 seconds. All 22
  scenes are on `/full-story`. What each page is made of is in
  `src/app/content/landing-page.content.ts` and `full-story-page.content.ts`.
- "What I did" on the short page is three scenes that run through all eight projects, one
  or two lines each, while a figure climbs eight numbered steps. The words are in
  `landing-demo/rundown.json`. "See the full story" comes at the end of them, not on the
  landing screen, and leads to "What I did" in the full story.
- Contact is "Let's talk" with buttons whose icons are made of grains, on both pages.
- Labels on the pictures are 15, 17 and 20px on phone, tablet and desktop. They stay inside
  the picture's part of the screen and off each other.
