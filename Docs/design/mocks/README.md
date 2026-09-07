# Approved structure mock

`reel.html` is the approved structure mock for the portfolio, recovered from the
published artifact:
https://claude.ai/code/artifact/f01848c9-50d4-4a9d-b97d-2abac3528000

**It is a reference for behaviour and structure, not code to copy.** The build is
Angular 22 with signals; this file is plain HTML/CSS/JS. What it pins down:

- The section spine: masthead → 00 beliefs → 01 the reel → 02 where it landed.
- The three-state theme token block (bare `:root`, guarded
  `prefers-color-scheme`, `[data-theme]`) — carry this pattern verbatim.
- The episode state model: `data-open` (one at a time) and `data-skipped`
  (numbers revealed, skip button hidden), driven by CSS, with
  `aria-expanded` on the head button.
- The `prefers-reduced-motion` reset.
- Type pairing (Archivo / IBM Plex Sans / IBM Plex Mono) and the pinned palette.

Where this mock and `../BRIEF.md` disagree, **the brief wins**. Two known
divergences, both deliberate in the brief:

1. The mock shows six episodes and `NN / 06` markers. The brief cuts the count
   to five and reclassifies `01 Learning the domain` as setup, not a system.
2. The mock has no §03 About or §04 Contact; the brief adds both.

Content in the mock is subject to the same rules as everywhere else: the dates
are an unverified reconstruction and the four belief statements are drafts
awaiting Rajarshi's own words. Do not treat either as final.
