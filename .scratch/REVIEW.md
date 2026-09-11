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
