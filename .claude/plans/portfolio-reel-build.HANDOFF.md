# Handoff — portfolio reel build

**Plan:** `.claude/plans/portfolio-reel-build.plan.md` (approved, "go ahead")
**State as of 2026-09-07:** all code written, `pnpm test` green (26/26).
`pnpm build` has **not been run yet** — that is the first thing to do.

---

## How to resume

```
/ecc:feature-dev  resume .claude/plans/portfolio-reel-build.HANDOFF.md
```

`feature-dev` is the ECC lifecycle skill that owns orchestration and can fan
work out to subagents. Per `CLAUDE.md` it enters at **phase 5 (Implementation)** —
phases 1–4 are already satisfied by `Docs/design/BRIEF.md`. Follow it with
`/ecc:quality-gate` and `/ecc:code-review`.

Useful subagents for what remains, if the session wants to parallelise:
`ecc:build-error-resolver` (the build run), `ecc:a11y-architect` (the AXE pass),
`ecc:typescript-reviewer` and `ecc:code-reviewer` (review).

**Node:** this machine's `node` is v18.19.1; Angular 22 and pnpm need ≥22.
Every command so far ran with a scratchpad-local Node 22.22.3 prepended to
`PATH`. That scratchpad is session-scoped and **will be gone tomorrow** —
install Node 22+ properly (`nvm install 22`) before resuming.

---

**Always go through pnpm, never bare `ng`.** `src/app/content/profile.generated.ts`
is gitignored and absent from a fresh clone; `src/app/page/page.ts` imports it.
`pnpm build`, `pnpm test` and `pnpm start` regenerate it first via the
`prebuild`/`pretest`/`prestart` hooks. A direct `ng build` or `ng test` skips
those hooks and fails with `cannot find module '../content/profile.generated'` —
that error means the hook was bypassed, not that the file is missing from the
repo. Recover with `node scripts/build-profile.mjs`.

---

## Done

| Plan task | Files |
|---|---|
| 1 Tokens + theme CSS | `src/styles.scss`, `src/index.html` (fonts, pre-paint theme script, `<noscript>` override) |
| 2 Content pipeline | `scripts/build-profile.mjs`, `package.json` pre-hooks, `.gitignore`, `angular.json` (Docs/Profile.pdf → `/Profile.pdf`) |
| 3 Content types + data | `src/app/content/{types,reel,beliefs,impact}.ts` |
| 4 Theme service | `src/app/theme/{theme,palette,contrast}.ts` |
| 5 Primitives | `src/app/ui/{section-rule,metric-tile,hud}.{ts,html,scss}` |
| 6 Episode + reel | `src/app/reel/{episode,reel}.{ts,html,scss}` |
| 7 Motion | `src/app/motion/{reveal.ts,cursor.ts,cursor.scss,smooth-scroll.ts}` |
| 8+10 Page + spine | `src/app/page/page.{ts,html,scss}`, `app.{ts,html}`, `app.routes.ts`, `app.spec.ts` |
| 9 Tests | `theme.spec.ts`, `palette.spec.ts`, `reel.spec.ts` (component), `content/reel.spec.ts` (content rules) |

Two content defects the tests caught and that are now fixed: the `~90% faster`
figure was missing its human-time-only condition, and the §02 headcount
condition is asserted never to state a reason.

## Remaining

1. **Run the plan's validation block.** Nothing below is verified without it.
   ```bash
   pnpm test          # green as of this handoff
   pnpm build
   grep -c "Auctions CMS" dist/RajarshiAg/browser/index.html   # must be ≥1: proves prerendered content
   node dist/RajarshiAg/server/server.mjs
   ```
   Expect first-build friction in `page.ts`: `viewChild.required(Reel)` is read
   by a `computed()` that the template consumes in the same pass. If SSR trips
   on it, give `episodeMark` a fallback rather than restructuring the page.
2. **Impeccable finish handoff** (`CLAUDE.md` rule 5):
   `impeccable detect --json <targets>` → `/impeccable audit` → one bounded
   `/impeccable polish` → `/impeccable document` (writes `DESIGN.md`).
3. **AXE + WCAG 2.2 AA on both faces**, light and dark. Acceptance criterion,
   not a review nicety.

## Decisions to report to the owner

- **Scroll-driven auto-open was not built.** `BRIEF.md` §6 describes episodes
  opening as they enter the viewport; the approved plan's Task 6 specifies
  click/keyboard only, and that is what exists. Auto-open shrinks content above
  the viewport and jumps the scroll position where scroll anchoring is
  unsupported (Safari). Reinstating it is a design call — escalate to
  `/impeccable animate` rather than deciding it in the build.
- **Left out of §03 About**, to stay inside the approved plan's scope: the
  Samsung R&D internship, and the AI SDLC personal project (up to 60% AI cost
  reduction, measured). Both are available content. The AI SDLC project **must
  be labelled a personal project, not ION work**, wherever it lands.

## `TODO(owner)` in the source — blocks deploy, not build

- `content/beliefs.ts` — all four statements are my words for his position.
  His edit is required before publication.
- `content/reel.ts` — episode dates are reconstructed and unverified; the
  `~90% faster` figure is placed on episode 05 and not split with 06.
- Portrait: §03 renders a dashed placeholder block. The reference image is a
  photograph of a stranger and is **not referenced anywhere in the app** —
  `build-profile.mjs` deliberately never emits `assets.photo`.
- `profile.yaml` — `meta.description` is a stub, `canonicalUrl` is null,
  `assets.cv` is the stale LinkedIn export.
- Outside this repo: the CV still says 31 → 11 minutes; LinkedIn still says
  97%/95%, "94% of data triage", and carries two conflicting email addresses.

## Late note — all three pinned design artifacts moved

On 2026-09-07, after this handoff was written, **every artifact the design docs
pin was republished from outside this session.** The build was written against
their previous versions. Re-read each (Artifact tool, `action: "read"`, the URL)
and diff before assuming the code still matches what was approved:

| Artifact | Pinned by | New version | Diff against |
|---|---|---|---|
| Structure, approved | `BRIEF.md` §Mocks | `1788725330-ad1f` | `BRIEF.md` §3, `Docs/design/mocks/reel.html` |
| Reel Palette Specimen | `PALETTE.md` | `1788807225-97a1` | `PALETTE.md` tokens, `src/app/theme/palette.ts`, `src/styles.scss` |
| Centrepiece Comparison | `BRIEF.md` §Mocks (superseded) | `1788725071-2993` | nothing — marked superseded; ignore unless it was un-superseded |

**The palette one is the load-bearing check.** `PALETTE.md` is the source
`src/app/theme/palette.ts` is typed from, `src/styles.scss` hard-codes the same
six tokens per face, and `palette.spec.ts` asserts their contrast ratios. If the
specimen's values moved, all three drift together and the spec will keep passing
against the *old* numbers — it verifies ratios, not that the values still match
the source. Diff the hexes by hand.

If any of them changed, that is a design change and belongs to impeccable
(`/impeccable colorize` for the palette), not to the build.
