# Design brief — rajarshiagarwal.dev (working title)

Produced by `impeccable shape`. Confirmed structure; motion and theming settled here.
This brief is the contract the build works from. It contains no code.

> **Superseded in part, 2026-12-31.** The site is now built from
> [`framer/`](framer/README.md). Sections 3, 5 and 6 describe the earlier reel,
> which no longer exists. The audience, anti-goals and content rules still hold.

---

## 1. Job and audience

**Visitor mode: Experience**, with a Persuade obligation on one path.

Three readers arrive, in descending volume:

| Reader | Context | Needs in the first 40 seconds | Needs if they stay |
|---|---|---|---|
| Recruiter / hiring manager | Scanning many tabs, non-technical or semi-technical | Title, seniority signal, headline numbers, resume link | Nothing more |
| Engineering interviewer | Sent the link before a call | Evidence of judgment, not tooling | The decisions and their alternatives |
| Peer / future collaborator | Curiosity, referral | Whether this person thinks well | Voice, POV, taste |

The site is itself the work sample: an AI Systems Architect whose portfolio is inaccessible or sloppy has disproved his own claim. Craft is load-bearing, not decorative.

**Anti-audience:** nobody is here to browse a project gallery. The site does not pretend to have shipped side projects it hasn't.

---

## 2. Outcome and proof

**Primary action:** the visitor leaves able to describe what Rajarshi does, and either opens the resume or makes contact.

**Success:** an engineering interviewer can name one non-obvious decision he made and why. A recruiter can state a number and a title.

**Proof is real or absent.** Every figure on the page traces to `PRODUCT.md`. No fabricated projects, metrics, testimonials, or employers.

Standing content constraints, carried from PRODUCT.md:

- **No client names.** ION publicly names none; the default is none here.
- **Mergermarket** may be named. Nothing beneath it may.
- Never write "options" for the auctions module — to a finance reader that means derivatives.
- Publish the 8 → 6 headcount. **Never the reasons.** They are other people's circumstances.
- Every time-saving figure states that it measures **human analyst time only, AI processing excluded.** The condition travels with the number, always.
- Phone number is published deliberately.
- The reference portrait is a photograph of a stranger and **must not reach a deployed build.**

---

## 3. Selected direction

**Visual authority:** greenfield. No incumbent world to preserve. The palette and typographic register are pinned by the owner from named references (`Docs/reference/DIRECTION.md`).

**Structural thesis — the reel.** The site is one prerendered page whose spine is chronological. The work is not a grid of cards to be sampled in any order; it is a sequence with a beginning, and the order carries meaning. Depth is scroll distance, not navigation.

**Focal moment:** section 01 opening its first episode — the page turning from statement of belief into evidence, without the visitor doing anything but scrolling.

**Sequence:**

| § | Name | Job |
|---|---|---|
| — | Hero | Name, one title, one subhead, a factual credential line. Two or three headline figures so a 40-second reader gets the numbers without scrolling into the reel. |
| 00 | How I work | Four beliefs, each with its evidence. Sets voice before claims. |
| 01 | What I did | The reel: five episodes, chronological, each opening into a three-beat narrative with a skip-to-numbers exit. |
| 02 | The impact | The whole reel resolved into a small set of paired before/after figures. |
| 03 | About | Portrait, education, resume link, location. |
| 04 | Contact | Email, phone, LinkedIn, GitHub. One clear action. |

**Episode 01 is the setup, not a system** ("Learning the domain"). The count is five episodes; the data service (~20% of a .NET microservice) does not earn one and appears in a colophon line under 03.

**Implementation consequence:** one Angular route, prerendered. All reel content exists in the served DOM; JavaScript changes only what is *revealed*, never what exists. The page must be fully readable with JS disabled.

---

## 4. Scope and boundaries

**In scope:** the single page, all five sections, theme system, motion system.

**Out of scope for this pass:** blog, case-study sub-pages, CMS, analytics, contact form backend (contact is direct links, not a form).

**Anti-goals — build none of these:**

- A project gallery or card grid of work.
- Scroll hijacking. Auto-advance may follow the visitor's scroll; it may never take the scrollbar.
- Counting-up number animations. They delay the one thing the reader came for and read as generated.
- A WebGL context for a cursor effect.
- A `100vh` hero that pushes the page out of its own first frame.
- Two titles joined by an ampersand.

---

## 5. States and ranges

- **Episode count:** five. Each narrative is three beats; a beat is one to three lines. If a beat needs a fourth, the episode is over-scoped.
- **Metric tiles:** two to three per episode; three in section 02. Every tile that has a truthful "before" shows it as `before → after`. Where no honest baseline exists (recall/precision — nothing was automated), the tile says so rather than inventing one.
- **Reel states:** on the stage, each episode is open, next (head waiting at the bottom edge), past, or future. Exactly one episode open at a time; opening one closes the rest — **except under reduced motion** (below), where every episode opens and a head press closes its own.
- **Copy ranges to survive:** episode titles up to 34 characters, role lines up to 60, figures up to 14 characters including the arrow (`$3k → $24k/mo`).
- **Theme:** light (default), dark, and the un-stamped system state. All three must resolve correctly.
- **Accent:** one, bronze, with a light-ground and a dark-ground value (`Docs/design/PALETTE.md`).
- **No-JS:** every episode renders open. No empty page.
- **Reduced motion:** every reveal resolves instantly to its final state. Auto-open
  does not run for this reader, so the reel opens **every** episode rather than
  leaving them scrolling past collapsed titles — the same state the no-JS reader
  gets. A head press still closes its own episode, so `aria-expanded` stays a
  control and not a label; **Next** only ever reveals its target, never closes it.
  (`/impeccable animate`, 2026-09-11; recorded in `.scratch/specs/SPEC-01-scroll-auto-open.md`.)

---

## 6. Interaction and layout

**Hierarchy.** One page, one column of meaning. Section headings are rules with a label, not full-viewport statements — an explicit correction of the reference site the owner named. Nothing but the hero owns a screen.

**The reel.** A scroll track under a sticky stage. The stage is the room between the section rule and the footer HUD; it holds still while the visitor scrolls through the track beneath it. The open episode fills the stage. Of the rest, only the next episode's head shows, waiting on a hairline at the stage's bottom edge; earlier and later episodes are out of sight.

The visitor's scroll distance, never an element's position in the viewport, decides what is open. Each episode owns a stretch of the track equal to its overflow (the part of it taller than the room above the next head, read by scrolling it inside the stage) plus a hold of `40svh`, kept empty for animation that will fill it later. Both terms are measured from the live layout and the viewport, so the switch points move with the device and are never fixed in px. The track's height is the sum of those stretches, so opening an episode never changes the page's height: nothing jumps, and nothing corrects the scroll.

At a switch the next head rises into place as the leaving episode slides up and fades; going back reverses it. Episodes have no ground of their own — the page's texture runs through them — so the open episode ends at the line where the next head waits, and nothing of it runs underneath that head. Nothing is ever scrolled for the visitor except when they press a control, or move keyboard focus to an episode out of sight, which brings it onto the stage. Each open episode offers **Skip to the numbers**, which reveals that episode's metrics, and **Next**, which advances. Titles are real buttons: focusable, `aria-expanded`, operable by keyboard alone, with the reel's state legible to a screen reader.

**Footer HUD.** Scroll position, current episode, coordinates, theme state. It lives in the footer *only* — the header does not repeat it. This is the second explicit correction of the named reference.

**Footer controls — theme.**

- Light/dark toggle, three-state aware: explicit choice persists, otherwise the system setting governs.
- **No accent switcher.** Cut by the owner after seeing alternative materials rendered: bronze is the world the references pin down, and a colour randomiser on a portfolio is variety, not meaning. Every accent-bearing surface still reads one token — so the page has exactly one pigment to change if that decision is ever revisited.
- Choice persists in `localStorage`, wrapped so a blocked read still renders the default correctly.

**Motion.** Restrained and orchestrated, not scattered. Five things move, and nothing else does:

1. **Smooth scroll** (Lenis, or equivalent) — the quality the owner named across three separate references. Disabled entirely under `prefers-reduced-motion`; native scrolling must never be broken.
2. **Hero entrance** — a single staggered mask-reveal of the title lines on load. One sequence, once.
3. **Episode switch** — the next head rises into place while the leaving episode slides out and fades; transform and opacity only, `--dur` on the one easing curve reused everywhere. This is the site's signature move and the only place motion carries meaning.
4. **Cursor follower** — a lerped element, `translate3d` only, on `(pointer: fine)` and never on touch. **No WebGL.** It reacts to interactive elements and does nothing else.
5. **Rules and arrows** — a hairline draws in as a section enters. Nothing else animates on scroll.

Everything is present at rest. No element sits at `opacity: 0` waiting for an observer; sections animate *from* a visible resting state, so the first paint, a shared preview, and a reduced-motion visitor all see a complete page.

**Responsiveness.** The reel's chronology column collapses above the title on narrow screens; beats stack. Metric tiles reflow to a count they fill — never one tile alone in a row. No horizontal page scroll at any width; wide content scrolls inside its own container.

---

## 7. Constraints and open decisions

**Platform:** Angular 22, standalone, zoneless, signals. SSR + prerendering to a static document. TypeScript 6.0.x, pnpm, Vitest.

**Accessibility is a product principle, not a checklist.** WCAG 2.2 AA and a clean AXE pass on both themes. Keyboard operability of the entire reel. Visible focus throughout. Motion fully defeated by `prefers-reduced-motion`.

**Reusable pieces the build should establish:** the episode (the only complex component), the metric tile, the section rule, the footer HUD, the theme service. Nothing else needs abstracting.

**A builder must not invent:** any figure, any date, any client name, any belief statement, or an accent value that hasn't been contrast-checked.

**Open, and owned by Rajarshi:**

1. **Episode dates.** Reconstructed in the mock; unverified. Blocks nothing until the reel is populated.
2. **The four belief statements** (§00). Drafted from his actions, in my words. This is the section where the wrong voice is fatal — his edit is required before publication, not before build.
3. **Portrait.** Shooting brief exists at `Docs/reference/README.md`. Placeholder must not deploy.
4. **Resume PDF.** Current file is the LinkedIn export standing in — stale metrics, missing education, wrong email.
5. **Meta description**, and a domain for the canonical URL.

**Stale sources to correct outside this repo:** the CV still says 31 → 11 minutes; LinkedIn still says 97%/95% and "94% of data triage", and carries two conflicting email addresses. A recruiter with two tabs open will see the conflict.

---

## Mocks

- Structure, **superseded**: https://claude.ai/code/artifact/f01848c9-50d4-4a9d-b97d-2abac3528000
- Centrepiece exploration, superseded: https://claude.ai/code/artifact/b83cf644-70fa-4552-8b7a-628d3f3e4001

**Do not diff the build against the Structure mock.** Checked 2026-09-11: it
still shows **six** episodes in the pre-reorder sequence, and still carries the
three palette tokens that failed AA (`#A77D49`, `#C3BBA3`, `#302C24`). Both were
superseded by owner decisions recorded in
`.claude/plans/portfolio-reel-build.plan.md` — seven episodes in the owner's
order, and the corrected tokens in `Docs/design/PALETTE.md`. The mock is kept
only as a record of the approved *shape*.
- Visual research and sources: `Docs/reference/DIRECTION.md`
