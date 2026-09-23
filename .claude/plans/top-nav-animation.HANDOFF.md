# Handoff — Top nav: animate with impeccable

**Date:** 2026-09-23
**Branch:** `claude/top-nav` (pushed; no PR yet)
**Commits:** `9a09866` (top nav), `4764a0f` (phone hamburger menu)
**Status:** Built and verified, **not animated**. The next step is a bounded
`/impeccable animate` pass on the nav. It was deferred because the impeccable
skill was not installed in the cloud session that built it. The owner will
supply the skill from their own machine.

---

## 1. What exists

A fixed top bar, styled as the footer HUD's twin: the same `--ground` 90% mix
background, 10px blur, and a hairline on the bottom edge where the footer has
one on top.

| Zone   | Content | Alignment |
| :----- | :------ | :-------- |
| Left   | Owner's name in the hero face (`--display`, 800, `font-stretch: 112%`, uppercase). Jumps to the hero (`#top`). | start |
| Middle | Links to `#how`, `#reel`, `#impact`, `#about`, `#contact` (mono, uppercase, `--fg-dim`, accent on hover) | centre |
| Right  | Theme toggle, moved out of `page.container` | end |

Owner decision: no visible divider between the three zones.

### Responsive behaviour
- **> 960px:** a single row, grid `1fr auto 1fr`.
- **721–960px:** the links take a second row and wrap if they must (`@include wide`).
- **≤ 720px (`@include mobile`):** the bar holds only the name and a hamburger
  button. The links and the theme toggle drop into a panel (`#nav-menu`) that
  hangs `position: absolute; top: 100%` below the bar. The panel's inset matches
  `.wrap`, so the links line up under the name.

### Files
- `src/app/components/top-nav/top-nav.component.{ts,html,scss,spec.ts}`
- `src/app/content/nav.content.ts` (`NAV_LINKS`, `HERO_TARGET`)
- `src/app/interfaces/nav-link.interface.ts`
- `src/app/styles/variables.scss`: `--nav-h` holds first-paint estimates
  (56 / 84 / 56px). At runtime the component overwrites it on `:root` with the
  bar's measured height (ResizeObserver).
- Consumers of `--nav-h`: the sections' `scroll-margin-top`, `app-episode`'s
  `scroll-margin-top`, the sticky `section-rule` (`top`), `.ep-head` and
  `.portrait`, and the hero's padding-top.
- `ScrollPort.to()` passes the target's `scroll-margin-top` to Lenis as `offset`.

### Mechanics the animation must not break
1. **Jumps go through `ScrollPort.to()`, never native anchors.** Lenis owns
   scroll. `go()` does `preventDefault`, closes the menu, calls `scroll.to()`, then
   `section.focus({ preventScroll: true })`. Sections carry `tabindex="-1"`.
2. **Menu state is the `menuOpen` signal.** The `.menu.open` class toggles
   between `display: none` and `display: flex` at the mobile breakpoint. **This
   is why there is no transition today.** `display` cannot interpolate. Animating
   it means one of:
   - `transition-behavior: allow-discrete` plus `@starting-style`, or
   - keeping it rendered and animating `clip-path`/`transform`/`opacity`,
     with `visibility: hidden` (or `inert`) when closed so it stays out of the
     tab order and the accessibility tree.

   **Either way, a closed menu must stay unreachable by Tab.** The a11y suite and
   the spec (`'starts closed, and says so'`) rely on that.
3. On wide screens `.menu` is `display: contents`, so its children sit in the
   bar's grid. An animation must not give `.menu` a box at > 720px.
4. **Only the bar's own height may change `--nav-h`.** The open panel is
   absolutely positioned. If the animation puts the panel in flow, every sticky
   heading shifts while the menu is open.
5. The host's `min-height` is a literal `56px`, deliberately. Reading
   `var(--nav-h)` there made it a ratchet: the value could only ever grow.
6. **No current-section indicator in the nav** (DIRECTION.md correction 1:
   it lives in the footer only). An "active link" animation would violate this.
7. Escape closes the menu and returns focus to `.menu-toggle`. Choosing a link
   closes it.

## 2. Suggested animation scope (for the owner to confirm with impeccable)
BRIEF.md does not specify nav motion. Per CLAUDE.md rule 1 the motion decision
belongs to impeccable. Candidates it will likely weigh:
- Menu panel open/close (the obvious gap).
- The hamburger ↔ ✕ icon morph. Today the SVG paths swap under an `@if`, so a
  morph means rendering both and transforming the lines.
- The bar's entrance, synchronised with the intro-loader reveal
  (`pageRevealed` in `page.container.ts`). The nav currently shows before the
  loader finishes.
- Link hover. Today it is a colour transition only.

Every motion must be defeated under `prefers-reduced-motion: reduce` (use the
`allows-motion` / `reduced-motion` mixins). `a11y/conformance.spec.ts`
"defeats all five motions" checks the existing five. Add a new motion to that
test if it is user-visible.

## 3. Verify after animating
```bash
# Node >= 22.22.3 is required by the Angular CLI. The cloud box had 22.22.2 and
# used `npx -y node@24` as a workaround.
pnpm test --watch=false         # 118 tests at handoff
pnpm a11y                       # 16 Playwright tests; builds first
```
Also check by hand at 375px: open the menu, press Escape (focus returns to the
button), open it again and choose a link (the menu closes and the section lands
flush under the bar). Repeat with reduced motion on.

Known pre-existing issue, not from this branch: `pnpm typecheck` fails on
`a11y/playwright.config.ts:16` (`string | undefined` passed to a `PathLike`).

## 4. After the animation
CLAUDE.md step 5: `impeccable detect --json` → `/impeccable audit` → one bounded
`/impeccable polish` → `/impeccable document` (updates `DESIGN.md`).
