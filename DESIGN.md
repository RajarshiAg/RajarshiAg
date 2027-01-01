---
name: Rajarshi Agarwal, portfolio
description: One dark page where the same grains build a picture for every scene as you scroll.
colors:
  ink: '#0E0E0E'
  paper: '#EDE7D6'
  paper-dim: '#A29A87'
  bronze: '#CB9C5E'
typography:
  name: { fontFamily: 'Dancing Script', fontWeight: 700 }
  text: { fontFamily: 'Outfit', fontWeight: '400 to 700' }
  label: { fontFamily: 'JetBrains Mono', fontWeight: 400 }
---

# The design system as built

`Docs/design/framer/` is the locked design and decides every size, colour and
timing. This file says how the build carries it, and what to keep when changing it.

## The idea

There is one material: bronze grains on near-black. The landing portrait is made of
them. Scrolling takes the portrait apart and the same grains build the next scene's
picture, until they return to the portrait at the end. Text shares the
stage with one picture at a time.

The landing page is a short version in eight scenes. `/full-story` has all 22.

## Colour

Four colours, in `src/app/styles/colors.scss`. Bronze marks what matters: titles,
figures, the current chapter, the main button. The grains use a seven-step bronze
ramp in `film/ramp.film.ts`. There is no light theme.

## Type

Dancing Script is for the name only. Outfit carries everything that is read.
JetBrains Mono labels parts of a picture. Sizes are set with the `text-size` mixin,
which takes desktop, tablet and phone sizes in the design's pixels and writes rem.

## Layout

A scene is one screen: text on one side, picture on the other, picture on top on a
phone. Breakpoints are 1200 and 810. When a scene's text cannot fit the screen
(a short window, enlarged text), the whole page becomes a plain document with faint
grains behind it.

## Motion

- Everything is a function of scroll. Scrolling back plays it backwards.
- Scrolling is native. The picture follows it softly, and nothing takes over the
  wheel or the finger.
- A scene's text arrives and leaves as one block, once its picture has formed.
- The only timed motion is the opening, once per page load, and it hurries if the
  reader scrolls.
- With reduced motion, scenes are still pictures with a clean cut between them.

## The landing portrait

It looks like the site's original hero, not the Framer version. Below 1200px it is
placed as in Framer; from 1200px up it keeps the original layout. Its grain size, noise,
contrast and light were tuned by hand and live in `film/hero-look.film.ts`. Do not
change them without asking.

## Keep

- Square corners, solid fills, no shadows, no gradients except the two veils that
  keep text readable over grains.
- Text contrast of at least 4.5:1, measured over the grains and not only the page.
- Targets of at least 44px.

## Avoid

- A second accent colour, a card grid, decorative icons.
- Motion that is not tied to scroll.
- Writing to the page's layout while scrolling.
