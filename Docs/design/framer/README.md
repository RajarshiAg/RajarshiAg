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

## The one exception: the landing hero

Raj, 2026-12-31: the hero's grains, noise and layout were tuned by hand over many
trials, and that look wins over the Framer version. The hero therefore follows
the original site (commit `d6a8cbc`): 6px solid cells, the original dither, film
noise, bronzes, face contrast, text veil, type and layout. The dials are in
`src/app/film/hero-look.film.ts`. The words, and the move into the first belief,
still come from this design. The contact scene shows the same portrait.
