# Plan — visual overhaul from owner review, 2026-09-11

**Status:** not started. Written from the owner's first full read of the built
site, recorded verbatim in intent and turned into work items. Nothing here has
been implemented.

**Who this is for:** the next agent picking the work up. Read
`.claude/plans/portfolio-reel-verification.HANDOFF.md` first for how the repo
runs and what it already guarantees — this file does not repeat it, and the
traps listed there are still live.

**Scope boundary the owner set:** *"Let's fix how the website looks first with
all this feedback, and then I have a lot more to say on the content. We will
tune the content after that."* So: layout, scale, motion, chrome and background
now; copy rewriting is a second pass and is **not** in this plan except where a
layout item cannot be built without a content decision (those are marked
**[needs content]**).

---

## Running it

```bash
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"; nvm use 24.20.0
pnpm install
pnpm typecheck    # three projects: app, spec, a11y
pnpm test         # 59 unit tests (Vitest)
pnpm a11y         # 16 browser tests, four theme faces (~1.2 min)
pnpm build        # SSR + prerender
```

Browser work needs `A11Y_CHROMIUM=$HOME/.cache/ms-playwright/chromium-1217/chrome-linux64/chrome`.
**Always go through pnpm, never bare `ng`** — the `pre*` hooks generate
`src/app/content/profile.generated.ts`, which is gitignored.

---

## Non-negotiables — unchanged by this review

These survive every item below. A visual change that breaks one is not done.

1. **WCAG 2.2 AA and a clean AXE pass on all four theme faces.** `pnpm a11y`
   stays at zero violations, no baseline file, no allowlist. Every new colour,
   every text-over-background in the new artwork, gets contrast-checked.
2. **Never invent a figure, date, client name, or belief statement.** Every
   number traces to `PRODUCT.md`. Where it records none, the field stays `null`.
3. **The portrait placeholder must not deploy.** The reference image is a
   photograph of a stranger and is referenced nowhere in the app. Keep it that way.
4. **No WebGL** (BRIEF §4). The background work below is CSS/SVG only.
5. **Motion is fully defeated by `prefers-reduced-motion`**, and native scrolling
   and keyboard focus are never broken.
6. **Lenis owns the scroll position.** Everything that moves the page goes
   through `ScrollPort`. Never call `scrollTo`/`scrollBy`/`scrollIntoView` directly.
7. **No client names beneath Mergermarket.** Time-saving figures always carry
   "human analyst time only".

---

## Owner rulings recorded by this review

The owner is the design authority. Three of these **reverse** something written
in a contract file, so the contract must be edited in the same commit as the
code — otherwise the build and the brief disagree again.

| # | Ruling | Contract to edit |
|---|---|---|
| R1 | Sections may fill the viewport. A section heading still never owns a screen *alone* — it shares the viewport with its content. | `BRIEF.md` §4 anti-goal currently bans a `100vh` hero; §6 says nothing but the hero owns a screen. Rewrite both to the sharper rule: **no element may own a viewport by itself; a section may fill one when its content is in it.** |
| R2 | The scroll HUD is **fixed** to the viewport, not parked at the page end. The **theme toggle moves to the top-right**, also fixed. | `BRIEF.md` §6 "Footer HUD … lives in the footer *only*" and "Footer controls — theme". The no-duplication rule still holds: the **section indicator** appears on exactly one surface (the HUD). The theme toggle is not an indicator and may sit in the corner. |
| R3 | Drop the "not ION work" half of the AI SDLC label. "Personal project" alone carries it. | `PRODUCT.md:129` says the label "must be labelled as such wherever it appears", and `about.spec.ts:14` asserts it. **Owner must edit `PRODUCT.md` himself** — an agent may not weaken a content constraint. Until he does, leave the label alone. |
| R4 | Headline figures leave the hero; §02 Impact carries the numbers instead. | `BRIEF.md` §3 promises "two or three headline figures so a 40-second reader gets the numbers without scrolling". See **Q1** — this one needs a decision before it is built. |
| R5 | "Skip to the numbers" goes away; an open episode shows its numbers. | `BRIEF.md` §5 "Reel states: collapsed, open, open-with-numbers-revealed" and §6 "Each open episode offers Skip to the numbers". Reduce to two states. |
| R6 | The footer reads **SECTION nn · Name**, not `REEL nn / 07`. | `BRIEF.md` §6 "Scroll position, current episode, coordinates, theme state". |
| R7 | HUD coordinates are **cursor X/Y**, not Delhi's latitude and longitude. | `DIRECTION.md` already records the owner's like as "Juba's `SCRL` / `CRSR` footer coordinates" — CRSR is the cursor. The build misread it. No contract change; this is a straight defect. |
| R8 | The colophon leaves §03 and belongs with the work, in §01. | `BRIEF.md` §3 places it "in a colophon line under 03". |

---

## Open questions — answer before building the item that depends on them

- **Q1 — do the hero figures go entirely?** The owner said *"maybe … remove the
  numbers from the very top part"* and proposed §02 Impact carry
  `31 → 3.1 min`, the triage LLMs, and spend governance instead. Removing them
  costs the recruiter the numbers in the first 40 seconds, which is the one job
  `BRIEF.md` §1 gives that reader. **Recommendation: keep exactly one figure in
  the hero** (`31 → 3.1 min per item`, the strongest and most legible), move the
  rest into a properly built §02. Needs a yes/no.
- **Q2 — justified text.** The owner asked for justified body copy. Justification
  without hyphenation opens rivers of whitespace, and WCAG 1.4.8 advises against
  it. **Recommendation: `hyphens: auto` + `text-wrap: pretty` + a tighter measure
  (~62ch) and keep ragged-right**, which reads as "composed" without the rivers.
  If the owner still wants justify after seeing it, `text-align: justify;
  hyphens: auto` is a one-line change. Needs a look, not a debate.
- **Q3 — the reference site URLs are not in this repo.** `DIRECTION.md` has the
  extracted research (palettes, type scales, motion stacks, the owner's likes and
  dislikes) but not the links. The six are named: **Parallel Universe, Mauricio
  Juba, Rishabh Upadhyay, Enzo Casalini, Obermann, Majd.** Ask the owner to
  re-paste the URLs before the background work (**W10**) — that item is the one
  that most needs to see the real thing.
- **Q4 — how much content is coming?** The owner says there is "way too little
  content" and more is coming in the content pass. Sections are being sized to
  fill a viewport; if episode bodies grow substantially, some of that sizing
  becomes automatic. Build the layout so height comes from content plus a
  `min-height` floor, never from a fixed height.

---

## Work items

Ordered. W1–W3 are foundational — everything else sits on the scale they set,
so do not start W4+ until they are settled.

### W1 — The page is too narrow on a landscape screen
**Owner:** *"why is the window shrunk horizontally? It is not even taking up 50%
of the horizontal screen … good for a mobile layout but not for a landscape one."*

**Cause:** `src/styles.scss:21` — `--maxw: 1120px`, a hard cap. On a 2560px
display the content column is 44% of the screen.

**Change:** make the measure fluid and let it grow on large screens, e.g.
`--maxw: min(1680px, 92vw)` with the `.wrap` padding also fluid
(`clamp(20px, 3vw, 64px)`). Keep a readable line length where it matters by
capping *prose* blocks in `ch`, not the whole page — the grid, the reel and the
HUD should use the full width.

**Acceptance:** at 2560px the content column fills ≥ 80% of the viewport; body
paragraphs stay ≤ ~70ch; no horizontal scrollbar at any width from 320px up.

---

### W2 — Everything is too small; sizing must be viewport-relative
**Owner:** *"Each section is very small. Increase the size of everything. Maybe
you used pixel sizes or direct sizing. This should be responsive so make the
sizing based on viewport height and viewport width."*

**Cause:** correct diagnosis. The type scale is mostly fixed px —
`body { font-size: 16px }` (`styles.scss:59`), `.mono` 11px, `.beat p` 15px,
`.prose p` 15px, `.item-body p` 15px, HUD 10.5px, chips 10px. Only four things
use `clamp()`. Spacing is fixed px throughout (`section-rule` 74px, `.tenet`
26px, `.ep-head` 26px).

**Change:** introduce a fluid scale as tokens in `:root` and use it everywhere.
`DIRECTION.md` records that the pinned reference uses a **hard two-tier jump,
not a smooth ramp** — display sizes, then functional sizes, nothing in between.
Preserve that: scale the two tiers, do not fill the gap.

- Type: `--t-display`, `--t-headline`, `--t-title`, `--t-lede`, `--t-body`,
  `--t-small`, `--t-mono`, each `clamp(min, vw-based, max)`. Minimum body size
  ≥ 16px on mobile — never scale text below it.
- Space: `--s-1 … --s-6` on the same clamp idea; section rhythm in `vh`/`svh`
  where it controls how much of the screen a section occupies.
- Use `svh`, not `vh`, anywhere a section height is set — `vh` is wrong under
  mobile browser chrome and causes a jump when the URL bar hides.

**Acceptance:** no literal `px` font-size outside the token block (a grep gate is
cheap to add); the page at 1920×1080 and at 390×844 both look deliberately set,
not shrunk; AXE clean on all four faces afterwards (text scaling can break
contrast on `--fg-dim`).

---

### W3 — Sections must fill the screen; the first viewport is too empty
**Owner:** *"each section should vertically take a bigger portion of the page.
When I open the screen, I should see only my name, the list of items, and all of
that information. The How I Work section … should be sitting just above the end
of the page so I know there is a next section after this … the website looks very
empty and it just doesn't look good."*

**Reconciliation:** this is **R1**. It does *not* reintroduce the thing the owner
rejected in `DIRECTION.md` ("section headings consuming a full viewport") —
what he rejected was a heading alone on a screen. A section that fills the
viewport *with its content in it* is what he is asking for.

**Change:**
- Hero occupies roughly the first screen: name, credential line, role, subhead —
  and the top edge of §00 visible beneath it as the scroll cue he describes.
  Implement with `min-height` on the hero, not a fixed height, so it cannot clip.
- Each `<section>` gets `min-height: 100svh` and internal vertical distribution
  (the rule at the top, content filling, air at the bottom) rather than the
  current stacked-blocks-with-margins.
- §00's four beliefs currently read as a short list; at viewport scale each
  belief row needs to be substantially taller — this is where W2's scale lands.

**Acceptance:** at 1920×1080 and at 1440×900, the hero plus the first belief row
fills the screen with the next section's rule just below the fold; no section
after the hero starts with more than ~15% of the screen empty; nothing clips at
600px viewport height.

---

### W4 — Fixed HUD, fixed theme toggle, and what the HUD says
**Owner:** *"The footer should be fixed in position and should not move when
scrolling … The light and dark mode toggle should be at the very top right of
the screen, again fixed. Let's not call it 'Reel' … call it 'Section' … show the
number and the section name."* Plus: *"the coordinates were not supposed to be my
location's coordinates. They were supposed to be the coordinates of my cursor."*

**Files:** `src/app/ui/hud.{ts,html,scss}`, `src/app/page/page.html` (footer),
plus a new section-tracking service.

**Changes:**
1. **Fix the HUD** to the bottom of the viewport (`position: fixed`). It must
   not cover content — add matching bottom padding to the page, and check it
   does not sit over the last contact row or the focus ring of anything.
   It stays inside a `<footer>` landmark.
2. **Move the theme toggle** out of the HUD to a fixed top-right control. It
   keeps its accessible name and its three-state behaviour (explicit choice
   persists, otherwise system governs). It must not collide with the skip-link,
   which also lives at the top on focus.
3. **`SECTION 01 · What I did`** replaces `REEL 01 / 07`. This needs a service
   reporting the current *section*, not the current episode — the existing
   `EpisodeFocus` only watches episodes. Either generalise it or add a sibling;
   the reel's own `mark` stays for the reel's internal use.
4. **`CRSR x y`** replaces the Delhi coordinates (`hud.html:4`). Track
   `pointermove`, throttle with `requestAnimationFrame` (the scroll handler in
   `hud.ts` is already the pattern to copy), gate on `(pointer: fine)` like the
   cursor follower does, and show something sensible on touch — or drop that
   field there. Decide the origin convention and write it down; the owner floated
   two and does not mind which, so pick top-left `0,0` increasing down-right,
   which is what the pointer events already give you.

**Acceptance:** HUD visible at every scroll position without scrolling to the
end; theme toggle reachable by keyboard as one of the first tab stops and
announced correctly; section name updates as you scroll; cursor readout moves;
AXE clean; nothing overlaps at 320px wide or 600px tall.

---

### W5 — The reel: auto-open fires too late, and episodes are too small
**Owner:** *"During scrolling I found that the opening of the cards is triggered
way too late. It should trigger much earlier so that it stays on the screen.
Right now, when I scroll down, subsection headings like 'Auction CMS' just go up
and out of my view."* And: *"each subsection or item in the timeline is a bit too
small. This should take up the entire screen space, leaving just a little bit at
the bottom."*

**Cause (timing):** `src/app/motion/episode-focus.ts:5` — `FOCUS_LINE_PCT = 40`,
with a 1% band, observing the **whole card element**. A card only reaches the
band once its top has travelled 60% of the way up the viewport, so the heading
is already leaving. Two compounding problems: an open card is far taller than the
band, so several cards can intersect at once and the last entry in the callback
wins arbitrarily (`episode-focus.ts:31-36`).

**Change:** move the line down (open as the head *enters* from below —
~70–80% of viewport height), and observe a **zero-height marker at the card's
head**, not the whole card, so exactly one thing can hold the line and the
report is unambiguous. Then re-tune against the real page rather than guessing.

**Change (size):** episodes get the W3 treatment — an open episode should fill
the screen with its content, with the next head just visible beneath.

**Acceptance:** scrolling at a normal speed never shows a head leaving the
viewport still collapsed; exactly one episode reports focus at any scroll
position; the existing reel tests (which drive `EpisodeFocus.index` directly,
never the observer) still pass — that seam is confirmed and must be kept.

---

### W6 — Remove "Skip to the numbers"; show the numbers
**Owner:** *"The 'Skip to the numbers' button should have opened automatically
when I scrolled … if I click it … the entire scrolling is fucked. I jump directly
from one section to the last one … Maybe we should just remove the button and
show the numbers directly."*

**This one change fixes three complaints at once** — the button that should not
need pressing, the scroll bug it causes, and one fewer control in the way.

**Cause of the jump (diagnosis, to be confirmed before fixing):** revealing the
numbers grows the episode, which pushes everything below it down. That movement
re-triggers the focus observer, which opens a different episode, which collapses
the previous one, which moves the page again — with `scrollCorrection` also
compensating. A feedback loop that terminates at the end of the reel matches the
symptom exactly. Removing the reveal removes the trigger; verify the loop cannot
still be entered by a collapse alone.

**Change:** delete the `skip` control and the `skipped` state; an open episode
renders its metric tiles inline. Touches `episode.html:51`, `episode.scss`
(`.skip`, `.numbers`, `:host([data-skipped])`), `reel.ts` (`skipped`, `skip()`),
`reel.html`, and the `html:not(.js)` block in `styles.scss:...` which currently
force-shows `.numbers` and hides `.skip`.

**Contract:** BRIEF §5 loses the third reel state, §6 loses the control (**R5**).

**Tests affected:** `reel.spec.ts` "skip reveals that episode's numbers and
retires its own control"; the a11y suite's two reel states per theme face
(16 tests) collapse to one state — re-derive the count rather than deleting
coverage, and keep the scan that checks nothing hides a violation inside a
collapsed body.

---

### W7 — §02 Impact is a repeat of the hero, and it is too small
**Owner:** *"The impact is repeated. We already had it in the very first part and
the section is way too small. I don't like it at all. Maybe improve the Impact
section and remove the numbers from the very top part. Maybe analyze the analysis
time per item: 31 to 3.1 minutes, triaging LLMs, spin governance."*

**Cause:** §02 is four lines of template — a bare `.figs` grid of the same tile
component the hero uses, with no build-up (`page.html`, the `02` section).

**Change:** make §02 the page's numeric climax rather than a row of boxes —
full-viewport, figures at display scale, each with its condition legible, paced
so they read one at a time. The three the owner named are all in `PRODUCT.md`:
`31 → 3.1 min` analyst time per item (`PRODUCT.md:115`, and the "human time only"
condition is mandatory), the triage model work (`:99-101`), and spend governance.
**[needs content]** for the exact three and their order. Hero figures per **Q1**.

**Acceptance:** no figure appears in both the hero and §02; every figure still
carries its condition; §02 fills a screen.

---

### W8 — §03 About: weak prose, broken education block, malformed Further work
**Owner:** *"the content is very meh, It lacks strength and feel … The education
part is very poorly structured … you have the year on the top-left role above the
company name. The company name is way too big and does not follow the standard
format across the website. The personal project doesn't even have a date … it
doesn't really need a Not ION Work … There is also this colophon. What the heck
is that?"*

**Structural (this pass):**
- **Education** is currently two `<p>` tags of run-on prose inside `.prose`
  (`page.html`, §03). Rebuild it as a structured list with consistent slots —
  institution, qualification, dates, honours — matching the `.item` idiom the
  rest of the page uses.
- **Further work headings** — `.item-title` is `clamp(21px, 2.5vw, 29px)`
  (`page.scss:232`) while the meta line above it is 11px mono. The owner reads
  the result as off-scale versus the rest of the site. Align it with the reel's
  episode-head treatment so one format covers every dated item on the page, and
  put the date in the same slot the reel uses rather than above the title.
- **Colophon** moves to §01 (**R8**) — it is a note about the work, and §01 is
  the work. Delete `.colophon` from §03; place it as a closing line in §01 with
  the same mono/dim register.
- **AI SDLC date** is genuinely absent: `PRODUCT.md` records none, so
  `about.ts:39` sets `when: null` deliberately. **Owner must supply the date** —
  an agent may not invent one. **[needs content]**
- **"Not ION work"** — do not touch until the owner edits `PRODUCT.md` (**R3**);
  `about.spec.ts:14` enforces it today and is correct to.

**Prose strength** is the content pass. **[needs content]**

---

### W9 — Body copy alignment and rhythm
**Owner:** *"The descriptions are not proper. They look like a paragraph that is
not clearly and nicely written. They are left-aligned, and it looks really bad
when it is aligned like this. It should have at least been justified or
something."*

See **Q2**. Whatever is chosen, apply it once, globally, to `.prose p`,
`.ev`, `.beat p` and `.item-body p` — four selectors that all set their own
`max-width` and `font-size` today and should share tokens after W2.

---

### W10 — §04 Contact is oversized and its hover is odd
**Owner:** *"The contact section is way too big for no reason. The animations
don't really make sense to me. The coloring should have been on both email and
email ID or something."*

**Cause:** `.contact-list .v` is `clamp(18px, 2.2vw, 26px)` in the display face
with 16px vertical padding per row (`page.scss:150-181`), and
`.contact-list a:hover .v` colours only the value, leaving the `Email` label
unchanged — which is the mismatch he is describing.

**Change:** bring the rows down to a size consistent with the new scale (they
should not out-shout §02's figures), and make the whole row respond to hover and
focus as one unit — label and value together, plus a rule or arrow if it earns
its place. Focus-visible must show the same state as hover, on the whole row.

---

### W11 — The background is plain; give it abstract, minimal art
**Owner:** *"the website is way too plain. The background should have some kind
of art, animation, or feel to it … The backgrounds need to be abstract and a
little bit minimal since they should work in both themes."*

**Constraints that bound this:** no WebGL (BRIEF §4); it must work on all four
theme faces without touching text contrast; it must be inert under
`prefers-reduced-motion`; it must not cost a frame budget on scroll, which is
where the site's whole "smoothness" claim lives; and it must be `aria-hidden`
and unreachable by keyboard.

**Approach to try, cheapest first:** a fixed, full-viewport layer behind the
content built from CSS gradients plus one SVG `feTurbulence` grain as a data
URI, at very low alpha, tinted from `--ground`/`--fg` so it re-tints per theme
automatically. If it needs to move, move it *very* slowly and only on a
`transform`, never on a property that triggers layout or paint. Hairline grid or
contour lines reading at 4–8% opacity are a good second material — they suit the
technical register `DIRECTION.md` already establishes (mono HUD, bracketed
numbers) far better than a blurred blob would.

**Do not** put artwork behind the metric tiles or the HUD without re-running
contrast on all four faces.

**Blocked on Q3** — ask for the reference URLs first. The owner is explicitly
comparing against those sites' backgrounds, and building this from memory is how
we end up rebuilding it twice.

---

## Suggested batching

Each batch is one `/code-review` (two axes, Standards and Spec, as the handoff
requires) and one push. Do not let a batch grow past what a reviewer can hold.

| Batch | Items | Why together |
|---|---|---|
| 1 | W1, W2, W3 | One scale change. Everything else measures against it. Re-run `pnpm a11y` hard — fluid type is the most likely thing to break contrast or the 320px floor. |
| 2 | W4 | Self-contained chrome: HUD, theme toggle, section tracking, cursor readout. |
| 3 | W5, W6 | Both are the reel's scroll behaviour; W6 likely fixes the bug W5 would otherwise have to work around. |
| 4 | W7, W8, W9, W10 | Section-by-section layout, sharing the W2 tokens. |
| 5 | W11 | Last, deliberately — artwork over a layout that is still moving is wasted work. |

After the last batch, re-run the finish chain the repo already uses:
`impeccable detect --json` → `/impeccable audit` → one bounded `/impeccable
polish` → `/impeccable document` (which rewrites `DESIGN.md` and
`.impeccable/design.json` — both are now stale the moment batch 1 lands).

## Contract files to update as the work lands

Do not leave these until the end; the build and the contract disagreeing is a
defect this repo has already been bitten by once.

- `Docs/design/BRIEF.md` — §3 (hero figures, colophon placement), §4 (the
  viewport anti-goal), §5 (reel states), §6 (HUD, theme control, skip control).
- `PRODUCT.md` — **owner only**: the AI SDLC label (R3) and its date.
- `DESIGN.md` + `.impeccable/design.json` — regenerate at the end, do not
  hand-patch.
- `.scratch/REVIEW.md` — one section per batch review, as rounds 1–3 already do.

## Still open from the previous phase

Neither is affected by this plan; both are the owner's.

- **Screen-reader pass** (RA-05 check 7) — VoiceOver or NVDA over the reel,
  recorded in `.scratch/EVIDENCE-a11y.md`. **Re-do it after batch 3**, since W4
  and W6 change the controls it would be testing.
- **Owner content** (RA-10) — belief statements, episode dates, portrait,
  `meta.description`, `canonicalUrl`, the CV PDF. Plus the stale numbers on the
  CV and LinkedIn, which contradict the site.
