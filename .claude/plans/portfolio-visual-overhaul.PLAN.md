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

**Rule zero — the owner has the final say.** *"My feedback is the final say …
there is no ban and no nothing except one rule that you have to build what I want
you to."* Nothing written in `BRIEF.md`, `DIRECTION.md` or this file outranks a
direct instruction from him. Those documents are a record of his earlier
decisions, not a constraint on his later ones: when they disagree with him, they
are what changes. Do not ask permission to follow an instruction he has already
given, and do not re-litigate a decision by quoting a document back at him.

The rest survive because they are about truth and reach, not taste. A visual
change that breaks one is not done.

1. **WCAG 2.2 AA and a clean AXE pass on all four theme faces.** `pnpm a11y`
   stays at zero violations, no baseline file, no allowlist. Every new colour,
   every text-over-background in the new artwork, gets contrast-checked.
2. **Never invent a figure, date, client name, or belief statement.** Every
   number traces to `PRODUCT.md`. Where it records none, the field stays `null`.
3. **The portrait placeholder must not deploy.** The reference image is a
   photograph of a stranger and is referenced nowhere in the app. Keep it that way.
4. **Placeholders, always — never a gap and never an invention.** Content that
   does not exist yet gets a visible, correctly-structured placeholder in the
   final layout: the real slot, the real spacing, the real type, marked as
   pending. This is the owner's standing instruction and it has been missed more
   than once. It is not in tension with rule 2 — *inventing* a figure or a date
   is forbidden; *leaving a shaped, labelled hole* is required. A field rendering
   as nothing, or an item silently missing a line its siblings have, is a defect.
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
| R3 | Drop the "not ION work" half of the AI SDLC label. "Personal project" alone carries it. | `PRODUCT.md:129` and `about.spec.ts:14` both enforce the longer label. The owner has ruled, so **update both to match his ruling** and attribute the change to it in the commit. `PRODUCT.md` records his decisions; this is one. |
| R4 | Headline figures leave the hero; §02 Impact carries the numbers instead. | `BRIEF.md` §3 promises "two or three headline figures so a 40-second reader gets the numbers without scrolling". See **Q1** — this one needs a decision before it is built. |
| R5 | "Skip to the numbers" goes away; an open episode shows its numbers. | `BRIEF.md` §5 "Reel states: collapsed, open, open-with-numbers-revealed" and §6 "Each open episode offers Skip to the numbers". Reduce to two states. |
| R6 | The footer reads **SECTION nn · Name**, not `REEL nn / 07`. | `BRIEF.md` §6 "Scroll position, current episode, coordinates, theme state". |
| R7 | HUD coordinates are **cursor X/Y**, not Delhi's latitude and longitude. | `DIRECTION.md` already records the owner's like as "Juba's `SCRL` / `CRSR` footer coordinates" — CRSR is the cursor. The build misread it. No contract change; this is a straight defect. |
| R8 | The colophon leaves §03 and belongs with the work, in §01. | `BRIEF.md` §3 places it "in a colophon line under 03". |
| R9 | **No WebGL, and no bans either.** Build the effects with the lightest thing that does the job — CSS 3D and scroll-driven animation first. Reach for something heavier only when the lighter thing demonstrably cannot do it, and then just do it: this is an engineering order, not a prohibition, and it needs no further permission. | `BRIEF.md` §4's WebGL anti-goal is superseded by this wording. Delete the ban, record the order. |
| R10 | **Every missing piece of content ships as a structured placeholder**, in the real layout, at the real weight. | New standing rule — non-negotiable 4. |

---

## Open questions — answer before building the item that depends on them

**None of these block the work.** Build the owner's stated preference, show him
the result, and change it if he says so. Do not stop and ask.

- **Q1 — the hero figures.** He said *"maybe … remove the numbers from the very
  top part"*, with §02 Impact carrying `31 → 3.1 min`, the triage models and
  spend governance instead. **Build it that way.** Worth one sentence when you
  show him, not a blocking question: the recruiter in `BRIEF.md` §1 gets the
  numbers in 40 seconds today, and loses that. Keeping a single figure in the
  hero is the cheap hedge if he wants it back.
- **Q2 — justified text.** The owner asked for justified body copy. Justification
  without hyphenation opens rivers of whitespace, and WCAG 1.4.8 advises against
  it. **Recommendation: `hyphens: auto` + `text-wrap: pretty` + a tighter measure
  (~62ch) and keep ragged-right**, which reads as "composed" without the rivers.
  Ship the hyphenated version, show him both if it is quick; `text-align:
  justify; hyphens: auto` is a one-line change either way.
- **Q3 — resolved.** The owner supplied the reference URLs; they are in
  **Reference sites** below, with what he wants taken from them. `W11` is
  unblocked, and three new items (`W12`–`W14`) come out of it.
- **Q5 — withdrawn; it should never have been asked.** The owner had already
  answered it by asking for the effects. His ruling is **R9**.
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

**The point of this item, stated correctly.** An earlier draft of this plan read
his complaint as "the personal project has no date". That was wrong, and he said
so: *"my feedback was not about not having a date … It was about lack of
structure and consistency. Any resume and portfolio website needs some level of
consistency which is missing in how you have placed the content."*

So the defect is **one format for dated items, applied everywhere** — and it is
currently four different formats on one page:

| Where | Today |
|---|---|
| Reel episode head | date in a 104px mono gutter, left of the title; role line beneath |
| Further-work item | date and attribution on one mono line *above* the title |
| Education | run-on prose inside a `<p>`, dates mid-sentence |
| Hero credential line | mono eyebrow, no date at all |

Pick one and impose it. The reel's head is the strongest candidate — it is the
most-seen and the best-built. Every dated thing on the site (episodes,
further-work items, both degrees) should then read as the same kind of object:
same slot order, same type roles, same rhythm. That, not the missing date, is
what he is reacting to.

**Placeholders, per non-negotiable 4:** where a slot has no content yet — the AI
SDLC date (`about.ts:39`, `when: null`, genuinely absent from `PRODUCT.md`) — it
renders as a **visible, styled placeholder in its proper slot**, not as nothing.
The item keeps the same shape as its siblings. Do not invent the date; do not let
the absence collapse the layout either. Same rule for the portrait, the meta
description, and anything else still pending.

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
- **AI SDLC date** — placeholder in the date slot until the owner supplies it
  (see above). Still **[needs content]**, but it must not look like an omission.
- **"Not ION work"** — drop it per **R3**; update `PRODUCT.md:129` and
  `about.spec.ts:14` to match the owner's ruling in the same commit.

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

**Unblocked** — the references are below. Open all six before writing any of
this; the owner is comparing against them directly, and the gap between "abstract
and minimal" as a phrase and as a rendered thing is where this item will be won
or lost. See `W14` for the cursor-reactive half, which he wants on the background
specifically.

---

---

## Reference sites — the owner's own list, with URLs

Supplied by the owner 2026-09-11. These are the six `DIRECTION.md` was extracted
from, and the standard the redesign is being measured against.

| Site | URL | Already recorded as liked (`DIRECTION.md`) |
|---|---|---|
| Parallel Universe | https://paralleluniverse.com.ua/en/ | Colour and typography. Its type scale is the pinned one: a hard two-tier jump, 164px display then 64/40/32/24, functional sizes 20 and below, nothing in the middle. Brackets its work numbers `[01]`–`[07]`. Runs the full GSAP + ScrollTrigger + SplitText stack. |
| Mauricio Juba | https://mauriciojuba.com/ | The hero, the theme toggle, the `SCRL` / `CRSR` footer coordinates, and sections 02–05. **`CRSR` is the cursor readout — the origin of R7.** Work cards judged *too cramped*; ours get more air. |
| Rishabh Upadhyay | https://www.rishabh-upadhyay.com/ | Clean animation. Near-monochrome, and carries **no motion library at all** — the restraint is the technique. |
| Enzo Casalini | https://www.enzo-casalini.dev/ | The cursor, and **nothing else**. `three.js` + WebGL with a `#F74FA7` scene fog. `DIRECTION.md` rejected copying the implementation: a lerped `translate3d` element reproduces the feel in ~30 lines. |
| Obermann | https://obermann-webdesign.de/ | The hero motion. SvelteKit + Lenis, no WebGL. Overline, oversized two-line headline with a deliberate break, subline, CTA, scroll cue — the break sets up a per-line reveal. |
| Majd | https://majd-portfolio.framer.website/ | Minimalism and smoothness. Framer-built, so expect its motion to be expensive to reproduce by hand — match the *feel*, do not chase the implementation. |

### What the owner wants taken from them

In his words: *"you can see that they all have some or other kind of 3d effects.
The scrolling is not just smooth, it builds an experience of opening and
revealing section with transitions in which one element from a previous section
transforms into something else in the next section. Some have an introductory
loader at the start. Each have some effects in background based on cursor
position."*

Four cross-cutting techniques, recorded as **his observations of the live sites**
— the per-site rows above are verified from their stylesheets and bundles, these
are not, and whoever builds each one should confirm it against the real site
first:

1. **Depth / 3D.** Present in some form across the set. See `W12` and **Q5**.
2. **Scroll as a sequence of reveals, with elements carrying across the seam** —
   a thing in one section becoming a different thing in the next, rather than
   sections simply stacking. See `W13`. This is the biggest single difference
   between these sites and ours, and the most valuable thing on this list.
3. **An introductory loader.** See `W14`.
4. **Background reacting to cursor position.** See `W15`. Note this is a
   *different* thing from the cursor follower we already ship, and the two must
   be designed together or they will fight.

---

### W12 — Depth, without buying a WebGL context
**Owner:** *"they all have some or other kind of 3d effects."*

**Ruled — build it, no permission needed (R9).** No WebGL. Start with
`transform: perspective()` plus `translate3d`/`rotate3d` on a small number of
layers, parallax driven by scroll position, and layered hairlines and grain
moving at different rates. All composited; nothing that triggers layout or paint.

If CSS 3D genuinely cannot produce an effect the owner wants, escalate to the
lightest thing that can and build it — say what you reached for and why, but do
not stop to ask.

CSS 3D transforms and scroll-linked parallax carry most of what reads as "3D" on
a portfolio at a fraction of the cost, and they degrade to a flat page under
`prefers-reduced-motion` with a media query rather than a second code path.

**Hard limits:** never move text far enough to hurt legibility mid-scroll; never
parallax anything a reader is trying to read; keep the compositor at 60fps on a
laptop — the site's entire claim is smoothness, and a janky 3D effect disproves
it more loudly than a flat page ever could.

---

### W13 — Scroll transitions that carry an element across the seam
**Owner:** *"it builds an experience of opening and revealing section with
transitions in which one element from a previous section transforms into
something else in the next section."*

This is the item with the most upside and the most ways to go wrong. It is also
where the current build is weakest: our sections simply stack, and the only
scroll-linked motion is a hairline drawing in.

**Approach, cheapest rung first:**
- **CSS scroll-driven animations** (`animation-timeline: view()` /
  `scroll()`) are native, run off the main thread, need no library, and are
  exactly this feature. They are the first thing to try.
- **`view-transition-name`** for an element that genuinely persists across a
  seam, if a same-document view transition fits the moment.
- Only if both fail, reach for a library — and note Rishabh's site achieves what
  the owner calls "clean animation" with *no* motion library at all.

**Candidate seams**, in rough order of how naturally the content supports it:
the hero's headline figure becoming §02's; an episode's number becoming the next
section's rule label; the section rule itself extending into the next section's
divider. **[needs content]** for which seam actually earns it — pick one or two
and make them excellent rather than animating every boundary.

**Constraints:** everything must be present at rest (`BRIEF.md` §6 — no element
sits at `opacity: 0` waiting for an observer, so first paint, a shared preview
and a reduced-motion visitor all see a complete page); it must survive Lenis
owning the scroll; and it must not re-enter the focus-observer feedback loop
described in `W6`.

---

### W14 — An introductory loader
**Owner:** *"Some have an introductory loader at the start."*

**Worth saying plainly before this gets built:** this site is prerendered and
already paints fast. A loader that delays real content is a cost paid by every
visitor, and the recruiter in `BRIEF.md` §1 — scanning many tabs, 40 seconds —
is exactly who pays it. It earns its place only if it *is* the first beat of the
design rather than a spinner in front of it.

**If it is built:**
- It must never gate content that has already rendered. Prerendered HTML is in
  the document; a loader that hides it is removing a working page.
- Show it once per session at most (`sessionStorage`), never on every navigation.
- Skipped entirely under `prefers-reduced-motion`.
- It must not steal or trap focus, must not be announced as a live region
  repeatedly, and the skip-link must still be the first tab stop after it.
- Hard ceiling on duration — if assets are slow, it ends anyway.

**Recommendation:** build it last, after `W13`, and only if the page still feels
like it starts too abruptly once the scroll sequence exists. It may well not.

---

### W15 — Background reacts to cursor position
**Owner:** *"Each have some effects in background based on cursor position."*

**The ring we already ship is fine and stays** — the owner said so explicitly:
*"I am fine with cursor ring but what I actually asked for the background
effects."* This item is not about the ring. It is the **background** responding
to the pointer: a gradient origin, a parallax offset, a light source, a field
that deforms near the cursor. Building a nicer ring does not satisfy this item.

Build it on `W11`'s background layer, not as a second system. Reuse the existing
pointer plumbing rather than adding a second `pointermove` listener: one
throttled source of cursor position should feed the follower, the HUD's `CRSR`
readout (`W4`) and this. Three listeners for one pointer is how a smooth site
stops being smooth.

**Constraints:** `(pointer: fine)` only — nothing here may be required on touch;
inert under `prefers-reduced-motion`; `transform`/`opacity` only, driven from a
single `requestAnimationFrame` loop; and it must never change the contrast of
anything readable, on any of the four theme faces.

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
| 5 | W11, W12, W15 | The background layer, its depth, and its cursor reactivity are one surface — build them together or they will fight. Last, deliberately: artwork over a layout that is still moving is wasted work. |
| 6 | W13 | The scroll seams, once the sections they join are final. |
| 7 | W14 | The loader, only if the page still starts too abruptly after batch 6. |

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
