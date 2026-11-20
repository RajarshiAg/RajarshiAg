# Code review — 2026-09-11

Two-axis review of `6063c6e...HEAD`. Both axes ran as parallel sub-agents against
separate contexts, and their findings are kept apart on purpose: code can follow
every standard while implementing the wrong thing, and vice versa.

## Fixed in response

| Axis | Finding | Fix |
|---|---|---|
| Standards | The gstatic preconnect was not dead — inlined `@font-face` rules still fetch font files from it | `21815e9`. The check that cleared the original change grepped `fonts.googleapis` only, so it passed one origin away from the regression |
| Spec | The Lenis requirement was silently dropped; `scrollBy` desyncs Lenis's internal target | `bc82864`. `ScrollPort` routes the correction through whatever owns the scroll |
| Spec | Compensation measured a 320ms animated collapse one frame in, correcting for almost none of it | `bc82864`. An off-screen collapse is now instant, so the shift lands in one measurable frame |
| Spec | The `before < 0` gate had been dropped, so a *visible* collapse also yanked the page | `bc82864`. Gate restored, with a test |
| Spec | No test asserted the correction fires at all | `bc82864`. Two tests, both mutation-checked |
| Standards | The reduced-motion query written out at four call sites | `9902372` |
| Standards | The observer stub never fired its callback, leaving the entry→index mapping and the rootMargin untested | `8f678c9` |
| Standards | `scrollIntoView` assigned onto `Element.prototype` and never removed, leaking across suites | `8f678c9`. Running the suites together is what surfaced it |
| Standards | `open()` / `reveal()` named nothing about reader intent | `c7c3135` |
| Standards | A comment quoted a BRIEF.md §4 rule §4 does not contain | `c7c3135` |
| Standards | Unexplained `- 1` in the rootMargin arithmetic | `c7c3135` |
| Standards | Reformatting churn in `angular.json` and `package.json` | `c7c3135` |

## Correction to an earlier claim

**`engines` already existed** at the merge base with the correct range, and
`.nvmrc` already pinned 24.20.0. `df8614e`'s message claims the branch added
`engines`; it did not — a script moved it, which is why the churn appeared. RA-01's
real content was the README rewrite and the `@types/node` bump. The pnpm warning
that started this came from the repo's own `engines` field, not a transitive
dependency. `SPEC-04` and `RA-01` are corrected to match.

## Open, and deliberately not fixed here

**1. The resume rule diverges from SPEC-01's wording — escalate to `/impeccable animate`.**
The spec says auto-open resumes "after the visitor has scrolled past a *different*
episode's focus line". Taken literally that defeats the rule it belongs to: the
next focus report is always a different episode, so a press would be undone
immediately. The build resumes when the focus line reaches the episode the reader
chose. The edge the reviewer identified is real — choosing an episode you never
scroll to suspends auto-open indefinitely — but it is hard to reach, because
pressing a head means seeing it, and the keyboard path scrolls the head into view
before activating it. Which rule is wanted is a feel question, and feel questions
belong to impeccable.

**2. `linkedSignal` for `openIndex` — considered, rejected.**
`CLAUDE.md` asks for `linkedSignal()` where state derives from several reactive
sources, and `openIndex` does. But opening an episode has to measure the DOM
*before* the state changes and schedule a correction *after* it. A `linkedSignal`
computation cannot do either. The effect stays.

**3. Loopback allowlist is wider than the ticket asked.**
`RA-02` said allow `localhost`; the build also allows `127.0.0.1` and `[::1]`.
Same host by another spelling, still not a wildcard, and it means a check that
dials the IP does not fail confusingly.

---

# Code review — round 2

Fixed point `24370aa...HEAD`, covering the AXE gate, the conformance suite and
the §03 content.

## The one that mattered

**An invented date shipped.** `about.ts` dated the AI SDLC workflow
"2025 – present"; PRODUCT.md records no date for it. CLAUDE.md rule 3 forbids
exactly this, and it is the failure mode the content pipeline exists to prevent.
Fixed in `2e452ea`: `AboutEntry.when` is `string | null`, the entry carries
`null`, and a test pins it so filling the field in requires a source.

The existing "dates, not durations" test could not have caught it — an invented
date is well-formed. Shape tests do not check provenance.

## Also fixed

| Axis | Finding | Fix |
|---|---|---|
| Standards | `a11y/` sat outside every tsconfig and carried three real type errors | `78eacf8` |
| Standards | Reduced-motion test read only the first hero line, which has no delay — vacuous | `78eacf8`, and it then exposed a real gap in the reset |
| Standards | Samsung framing test matched `/intern/` against a title containing "Intern" | `78eacf8` |
| Standards | Keyboard test claimed trap detection it could not perform | `78eacf8` |
| Standards | Target-size filter let hidden controls into the sample | `78eacf8` |
| Standards | Episode count hardcoded beside an importable `EPISODES` | `78eacf8` |
| Spec | `reuseExistingServer` unguarded — the gate could scan a stale build on CI | `78eacf8` |
| Spec | Condition string carried unsourced interpretation | `2e452ea` |
| Spec | `EVIDENCE-a11y.md` required by SPEC-03 did not exist | this commit |
| Spec | Motion 2, the hero reveal, was in the test's name but not its body | `78eacf8` |

## Round 3 — the §03 band, auto-open's feel, and the finish chain

Fixed point: `517b268`. Two sub-agents again, Standards and Spec. Three findings,
one real.

| Axis | Finding | Outcome |
|---|---|---|
| Standards | **HIGH — `next()` collapsed the episode it scrolled to.** Under reduced motion (`allOpen()`), `next` routed through `chooseEpisode`, whose toggle branch *adds* the target to `closed`. | Fixed: `next` now calls `revealEpisode`, which can only open. `chooseEpisode` keeps the press toggle. Regression test in `reel.spec.ts`, mutation-checked (restoring the old call turns it red). |
| Standards | MEDIUM — `@container (337px <= width <= 505px)` off by 2px; orphan tile said to reproduce at 506–507px. | **Does not reproduce.** Measured in Chromium across 320–560px against the grid's content-box edges: every row fills its width. The probe was itself mutation-checked — narrowing the band to 480px, and deleting the rule, each produce exactly the failures the reviewer predicted. No change. |
| Spec | `/impeccable animate`'s ruling reached `SPEC-01` but never `BRIEF.md`, so §5's "exactly one episode open at a time" contradicted the build. | Fixed: BRIEF §5 now carries the reduced-motion exception, including that `Next` only reveals. (The finding's other half — that the ruling was self-authored — is wrong: `/impeccable animate` was invoked, and a skill invocation leaves no trace in a diff.) |

The gap that let the defect ship: every `next()` test ran with
`setReducedMotion(false)`, and the reduced-motion block tested only head presses.
The two axes never crossed.

## Open

- **SPEC-03 says "no cursor element in the DOM" under reduced motion.** That was
  never the design: `<app-cursor>` always renders and either arms itself or does
  not. The test asserts the honest property — unarmed, untransformed. The spec
  line is what is wrong, and is noted rather than quietly satisfied.
- **Check 7, the screen-reader pass**, and the visual half of check 4. Both in
  `EVIDENCE-a11y.md`.
- Everything carried over from round 1 that was blocked on impeccable or the
  owner is still blocked.
