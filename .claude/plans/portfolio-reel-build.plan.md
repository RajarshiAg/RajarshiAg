# Plan: Portfolio reel — full build

**Source brief**: `Docs/design/BRIEF.md` (contract) · `Docs/design/mocks/reel.html` (approved comp) · `PRODUCT.md` (figures) · `profile.yaml` (identity)
**Complexity**: Large
**Status**: awaiting confirmation

---

## Context

The repo is a bare Angular 22 scaffold — `src/app/app.html` is still the CLI welcome page and `app.routes.ts` is an empty array. Design is finished and lives outside ECC: `BRIEF.md` is the contract, `reel.html` is the approved comp. This plan builds the single prerendered page the brief specifies, entering at feature-dev phase 5 (Implementation) per `CLAUDE.md`.

The site is itself the work sample. Accessibility and prerendered readability are acceptance criteria, not polish.

---

## Decisions taken in this session

| Question | Resolution |
|---|---|
| Episode count (brief says five, mock ships six) | **Owner override: seven, reordered.** See below. |
| Accent switcher | **Cut by the owner.** Bronze only, in a light and a dark face; light/dark toggle remains. Brief §6 amended. See `Docs/design/PALETTE.md`. |
| profile.yaml consumption | **Prebuild script** → typed TS. `yaml` devDependency, ~20-line generator. |

### Reel order (owner-specified, supersedes brief §3 and the mock)

```
01  Learning the domain            setup, not a system
02  Auctions CMS
03  Auction classification
04  Shared LangGraph platform
05  Auction extraction
06  Financial extraction
07  Model selection and governance
```

Markers read `NN / 07`. This reorders the platform ahead of both extraction pipelines — chronologically correct, since `PRODUCT.md` records the auction extraction project as *built on* the LangGraph platform.

**Content gap this opens (owner input needed, non-blocking):** the mock's single "Financial extraction" episode is now two. `PRODUCT.md` supplies one shared figure — *~90% reduction in time to complete, in production, still in active development* — and one qualitative claim — *serving multiple other domains and products company-wide*. Episode 05 and 06 need their figures separated. The content file will carry an explicit `TODO(owner)` marker on the ambiguous tile rather than duplicating the figure into both or inventing a second one.

---

## Resolved finding: the pinned palette failed AA

Measured against the comp before planning around it. Two tokens failed; both are
now fixed and recorded in **`Docs/design/PALETTE.md`**, which is the source the
theme service is typed from.

| Token | Was | Ratio | Now | Ratio |
|---|---|---|---|---|
| `--accent` light | `#A77D49` | 2.63:1 | `#745026` | 5.11:1 |
| `--edge` light | `#C3BBA3` | 1.36:1 | `#7E7468` | 3.25:1 |
| `--edge` dark | `#302C24` | 1.39:1 | `#70665A` | 3.44:1 |

`--accent` dark stays `#CB9C5E` (7.77:1) — it passed and the owner has approved it.
`--edge` was held to the 3:1 non-text floor on both grounds by owner decision,
though SC 1.4.11 would have exempted the static chips; a single edge token that
always clears the floor is the safer contract. `--hair`/`--hair-2` are decorative
separators and are untouched.

The switcher is gone. The owner saw emerald, ruby and obsidian rendered and cut
them: bronze is the world the references pin down, and the alternatives were
variety without meaning. The build ships **one material in two faces**. Every
accent-bearing surface still reads a single token, so reinstating a second
material later costs a token block, not a refactor. `Docs/design/mocks/reel.html`
carries these tokens; `Docs/design/PALETTE.md` is the source.

## Patterns to mirror

The repo has no application code yet, so there is nothing to inherit beyond the CLI scaffold's conventions. Stated explicitly rather than invented:

| Category | Source | Pattern |
|---|---|---|
| Naming | `src/app/app.ts` | class `App`, files `app.ts` / `app.html` / `app.scss`, no `.component` suffix |
| Component style | `src/app/app.ts:3` | no `standalone: true`, no explicit `changeDetection` — both are v22 defaults |
| Tests | `src/app/app.spec.ts` | Vitest + `TestBed`, colocated `*.spec.ts`, `await fixture.whenStable()` |
| SSR | `src/app/app.routes.server.ts` | `RenderMode.Prerender` on `**` — already correct, no change |
| Theme tokens | `Docs/design/mocks/reel.html:8-30` | three-state block: bare `:root`, `prefers-color-scheme` guarded by `:not([data-theme="light"])`, then `[data-theme="dark"]`. **Carry verbatim.** |
| Episode state | `Docs/design/mocks/reel.html` | `data-open` / `data-skipped` attributes, CSS-driven, `aria-expanded` on the head button |

---

## Architecture

One route, one page component, five reusable pieces (brief §7 names exactly these).

Sections without state — hero, beliefs, impact, about, contact — are **markup inside `page.html`**, not components. They compose `<app-section-rule>` and `<app-metric-tile>`. A component per stateless section would be twelve files carrying no logic; the reel is the only thing with a state machine.

```
src/app/
  page/page.ts|html|scss          the single route component; composes everything
  reel/reel.ts|html|scss          state machine: one open at a time, skip, next
  reel/episode.ts|html|scss       one episode; aria-expanded, data-open/skipped
  ui/section-rule.ts|html|scss    label + hairline (brief §6: never owns a screen)
  ui/metric-tile.ts|html|scss     before → after, or the honest "no baseline" state
  ui/hud.ts|html|scss             footer HUD: scroll, episode, theme, coordinates
  theme/theme.ts                  @Service: 3-state light/dark, localStorage
  theme/contrast.ts               pure WCAG ratio function
  motion/smooth-scroll.ts         Lenis wrapper, reduced-motion + SSR gated
  motion/cursor.ts                lerped follower directive, (pointer: fine) only
  motion/reveal.ts                IntersectionObserver directive for rules/arrows
  content/types.ts                Episode, Beat, Metric, Belief interfaces
  content/reel.ts                 the seven episodes
  content/beliefs.ts              four tenets (drafts, owner edit pending)
  content/impact.ts               §02 paired figures
  content/profile.generated.ts    emitted from profile.yaml — gitignored
scripts/build-profile.mjs         yaml → typed TS, runs on prebuild
```

---

## Tasks

### 1 — Tokens, type scale, reset
Port the mock's `:root` block into `src/styles.scss` verbatim — it now carries the corrected tokens. Add the `prefers-reduced-motion` reset. Type scale is Parallel Universe's hard two-tier jump per `DIRECTION.md` — display sizes, then everything functional at 10–20px. Google Fonts `<link>` stays in `index.html`; the Angular builder inlines it at build (`optimization.fonts.inline`, default on) so it costs no runtime request.
**Validate:** `pnpm build` succeeds; no external font request in the prerendered output.

### 2 — profile.yaml pipeline
`scripts/build-profile.mjs` parses `profile.yaml` with `yaml` and writes a typed `content/profile.generated.ts`. Wired as `prebuild` and `pretest` in `package.json`; the generated file is gitignored so it can never drift from the YAML.
**Validate:** delete the generated file, run `pnpm build`, confirm it regenerates and the hero renders the real name.

### 3 — Content files
Type the four content shapes, then transcribe from `PRODUCT.md` — never from memory, never from the mock where the two disagree. Standing constraints encoded as data, not convention:
- Every time-saving metric carries a mandatory `condition` field. The type makes it non-optional so the "human analyst time only, AI processing excluded" note cannot be dropped by omission.
- Metrics with no honest baseline carry `baseline: null` and render the brief §5 "nothing was automated" statement, not an invented zero.
- No client names. `Mergermarket` permitted; nothing beneath it.
- The 8 → 6 headcount ships; the reasons are absent from the file entirely.
**Validate:** unit test asserting every metric whose label or value mentions time carries a non-empty `condition`.

### 4 — Theme service
`@Service` with signals. One axis: **mode** `'light' | 'dark' | null` (`null` = system, stamps nothing). One `localStorage` key, read and write both wrapped in `try/catch` so a blocked read still renders the default (brief §6). SSR-safe — no `document` at construction.

A four-line inline script in `index.html` `<head>` stamps `data-theme` before first paint, so a persisted dark choice never flashes light. This is the standard fix and the only script that runs before hydration.
**Validate:** `theme.spec.ts` covers all three states and a `localStorage` that throws on read.

### 5 — Palette contrast gate
`contrast.ts` is a pure WCAG ratio function. `palette.spec.ts` asserts **both faces** meet 4.5:1 for text roles and 3:1 for the edge, using the ratio table in `PALETTE.md` as the test table. Any future token edit that breaks a floor goes red.

This is the automated half of the accessibility acceptance criterion, and it is more reliable than axe-in-jsdom, which cannot compute contrast without layout. The full AXE pass belongs to `/impeccable audit` in the handoff step.
**Validate:** `pnpm test` — add a deliberately failing colour locally and confirm the suite goes red.

### 6 — The reel
`reel.ts` owns `openIndex` and a `skipped` set. Opening one closes the rest. `episode.ts` renders head button + body; the head is a real `<button>` with `aria-expanded`, keyboard-operable, `aria-controls` pointing at the body.

Open/close animates via `grid-template-rows: 0fr → 1fr` — no JS height measurement, works everywhere, honours the brief's ~320ms and single easing curve.

**No-JS (brief §5, "every episode renders open"):** SSR prerenders with `openIndex = 0`, matching the client's initial state, so there is no hydration mismatch and no collapse flash. A `<noscript>` style block forces every body open. Every episode's full text — beats, metrics, conditions — is in the served DOM regardless; JS changes only what is *revealed*.

**Skip to the numbers** reveals that episode's metrics and hides itself. **Next** advances and scrolls to the target — the only place anything is scrolled for the visitor, and only on a press (brief §4: no scroll hijacking).
**Validate:** `reel.spec.ts` — opening B closes A; `aria-expanded` tracks state; skip reveals numbers and hides its own control; next advances and stops at the last.

### 7 — Motion
Five things move; nothing else does.
- **Smooth scroll** — Lenis (~3KB gz, named by the brief as the quality the owner wants). Constructed only in the browser, only when `prefers-reduced-motion` is not set. Destroyed on teardown. Native scrolling and keyboard focus are never intercepted.
- **Hero entrance** — one staggered CSS mask-reveal of the title lines, once, on load.
- **Episode open/close** — task 6. The signature move.
- **Cursor follower** — a lerped `translate3d` element, `(pointer: fine)` only, `rAF` loop. **No WebGL.** ~30 lines per `DIRECTION.md`.
- **Rules and arrows** — a hairline draws in via `IntersectionObserver` + `scaleX`.

Everything is present at rest. Nothing sits at `opacity: 0` waiting for an observer, so first paint, a shared preview, and a reduced-motion visitor all see a complete page (brief §6).
**Validate:** run with `prefers-reduced-motion: reduce` forced in DevTools — no Lenis instance, no cursor element, every reveal at its final state; tab through the whole reel with the mouse untouched.

### 8 — Sections 03 About and 04 Contact
Neither exists in the comp; the brief specifies their contents but not their layout. Built from the **existing primitives only** — section rule plus body copy — so no new visual language is invented. The `.NET` data microservice colophon line (~20% contribution) sits under 03 per brief §3.

**The reference portrait must not reach a deployed build** (brief §2, `profile.yaml`). §03 renders an accessible placeholder block, and the stranger's photograph is never referenced by the app at all — a guard by construction rather than a check that can be forgotten. `NgOptimizedImage` goes in when the real portrait lands.

The CV link reads `profile.yaml`. The current file is the stale LinkedIn export; it ships in this build and blocks deploy, noted in `README.md`.

### 9 — Footer HUD
Scroll fraction, current episode `NN / 07`, theme state, Delhi coordinates. **Footer only** — the header does not repeat it (brief §6, and an explicit correction of the named reference). Scroll fraction updates from an `rAF`-throttled passive listener so it works with Lenis and without it.

### 10 — Page assembly and scaffold removal
`page.ts` composes the spine. `app.html` drops the CLI welcome page for `<router-outlet>`. `app.routes.ts` gets the single `''` route. `app.spec.ts` loses its `Hello, RajarshiAg` assertion. `index.html` gets the real title, meta description from `profile.yaml`, and `lang="en"`.

---

## Validation

```bash
pnpm test                      # unit: contrast gate, theme states, reel machine, content conditions
pnpm build                     # SSR + prerender must succeed
grep -c "Auctions CMS" dist/RajarshiAg/browser/index.html   # >0 proves reel content is in the served DOM
node dist/RajarshiAg/server/server.mjs                      # SSR server boots
```

Manual, before calling it done:
1. Keyboard alone, mouse untouched: open every episode, skip to numbers, advance, toggle theme. Focus visible throughout.
2. DevTools → Rendering → `prefers-reduced-motion: reduce`: no smooth scroll, no cursor, everything at rest state.
3. Disable JavaScript: every episode open, every figure and its condition readable.
4. 320px width: no horizontal page scroll; chronology column above the title; no lone metric tile in a row.
5. axe DevTools on light, dark, and system — deferred to `/impeccable audit` for the full sweep.

---

## Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| Light accent fails AA in every text role | **Resolved** | Corrected in `PALETTE.md` and the mock; the contrast test is the standing gate |
| Hydration flash as the reel collapses | Medium | SSR and client share `openIndex = 0`; `<noscript>` handles the JS-off case instead |
| Lenis breaks keyboard focus or native scroll | Medium | Reduced-motion and SSR gated; manual keyboard pass is an acceptance step |
| Placeholder portrait reaches a deploy | Low but severe | App never references the file; §03 renders a placeholder block |
| Episodes 05/06 split duplicates one figure across both | Medium | `TODO(owner)` marker in the content file; no figure invented or reused |
| Belief statements ship in my voice, not his | Certain until edited | Brief §7 item 2 — owner edit required before publication, not before build |

---

## Acceptance

- [ ] Seven episodes, owner's order, `NN / 07`
- [ ] Every figure traces to `PRODUCT.md`; every time figure carries its condition
- [ ] No client names; no invented figure, date, or belief
- [ ] Contrast gate green on both faces
- [ ] Full keyboard operability, visible focus, `aria-expanded` correct
- [ ] Reduced motion fully defeats all five motions
- [ ] JS disabled: complete, readable page
- [ ] No horizontal scroll at any width
- [ ] `pnpm build` prerenders; `pnpm test` green
- [ ] Anti-goals absent: no card grid, no scroll hijack, no count-up numbers, no WebGL, no 100vh hero, no ampersand title

## Deferred to the impeccable handoff

`impeccable detect --json` → `/impeccable audit` → one bounded `/impeccable polish` → `/impeccable document`.

## Blocks deploy, not build

Real portrait · real CV PDF · owner's belief statements · verified episode dates · meta description and canonical domain · stale CV and LinkedIn figures corrected outside this repo.
