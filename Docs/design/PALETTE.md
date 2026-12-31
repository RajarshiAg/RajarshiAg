# Palette — resolved

> **2026-12-31:** the site is dark only now. Of the colours below, the dark
> ground, ink, ink dim and accent are in use, as `--ink`, `--paper`,
> `--paper-dim` and `--bronze`.

Produced by `impeccable colorize`. This file resolves the contrast defects found
in the approved comp and is the source the theme service is typed from.

**One material: bronze, in a light and a dark face.** There is no accent
switcher and no randomiser — an owner decision, taken after seeing the
alternatives rendered. Bronze is the world the references pin down; the others
had nothing to be but variety.

Specimen (live light/dark toggle):
https://claude.ai/code/artifact/471bdcee-62ef-4989-b0b3-5e9f1940a7d1

## The model

One axis: **mode**, three-state as BRIEF.md §6 requires — explicit choice
persists, otherwise the system setting governs. Bare `:root` carries light,
`@media (prefers-color-scheme:dark){:root:not([data-theme="light"])}` carries
dark for the un-stamped state, `:root[data-theme="dark"]` for the explicit one.

The structure the references pin down (`DIRECTION.md`): tinted paper, near-black
ink, one pigment used sparingly. The ink never carries the colour — the warmth
sits in the paper.

## Tokens

| Face | Ground | Surface | Edge | Ink | Ink dim | Accent |
|---|---|---|---|---|---|---|
| light | `#E1D9C1` | `#EBE8E2` | `#7E7468` | `#0E0E0E` | `#59544A` | `#745026` |
| dark | `#0E0E0E` | `#17150F` | `#70665A` | `#EDE7D6` | `#A29A87` | `#CB9C5E` |

## Verified contrast

| Pair | Light | Dark | Floor | |
|---|---|---|---|---|
| Accent on ground | 5.11 | 7.77 | 4.5 | pass |
| Accent on surface | 5.83 | 7.34 | 4.5 | pass |
| Ink on ground | 15.76 | 13.67 | 4.5 | pass |
| Ink dim on ground | 5.34 | 6.94 | 4.5 | pass |
| Edge on ground | 3.25 | 3.44 | 3.0 | pass |

`--hair` and `--hair-2` are section rules and separators — the ink at 16% and
8%. They carry no boundary duty and SC 1.4.11 does not reach them.

## What changed from the comp

| Token | Was | Ratio | Now | Ratio |
|---|---|---|---|---|
| `--accent` light | `#A77D49` | 2.63 | `#745026` | 5.11 |
| `--edge` light | `#C3BBA3` | 1.36 | `#7E7468` | 3.25 |
| `--edge` dark | `#302C24` | 1.39 | `#70665A` | 3.44 |
| `--accent` dark | `#CB9C5E` | 7.77 | unchanged | 7.77 |

The light accent carried text in five places — the open episode title, the
`NN / 07` mark, the lede emphasis, the beat keys, the §02 figures — so 2.63:1
failed the body floor and the large-text floor at once. `--edge` is the only
visible boundary of the skip button and the chips; holding it to 3:1 on both
grounds is why they now read as objects rather than as a whisper. That was an
owner decision: SC 1.4.11 would have exempted the static chips as decorative,
but one edge token that always clears the floor is the safer contract.

Saturation is kept low throughout. On a wide-gamut (P3) display, sRGB values
render more saturated than authored, and this set has the headroom to absorb it.

## Verification log

**2026-09-11** — the specimen artifact was re-read and every token diffed by hand
against this file, `src/app/helpers/palette.helper.ts` and
`src/app/styles/colors.scss`. All twelve values across both faces match exactly,
`--hair` and `--hair-2` included. No drift.

Worth stating why this check is done by hand: `palette.helper.spec.ts` asserts
contrast *ratios*, not that the values still match this file. If a token moved, all three
copies would move together and the spec would keep passing against the old
numbers. The ratio gate cannot catch drift; only a diff can.

## Build contract

- Every themed surface reads the six tokens and nothing else. No component
  hard-codes a hex.
- The theme service stores **mode only**: `'light' | 'dark' | null`, where
  `null` means system. One `localStorage` key, read and write both wrapped so a
  blocked read still renders the system face correctly.
- `palette.spec.ts` asserts the five ratio rules above on both faces.
- `Docs/design/mocks/reel.html` carries these tokens; this file is the source.
