# Board — portfolio reel, post-handoff

**Status 2026-09-11.** Done: RA-01, RA-02, RA-03, RA-04, RA-06, RA-07, **RA-08**,
RA-09, and RA-05 bar its screen-reader check. `/impeccable layout` answered §03
on 2026-09-11 and the band is built, so RA-08 is closed both halves. Remaining
work is blocked on the owner or on impeccable — see `../REVIEW.md` and
`../EVIDENCE-a11y.md`.

Branch `claude/nice-fermi-rthx7i`. Specs in `../specs/`. Evidence in `../VERIFICATION-REPORT.md`.

| # | Title | Spec | Size | Blocked by | Blocks |
|---|---|---|---|---|---|
| **RA-01** | Pin the Node floor | SPEC-04 | XS | — | everything |
| **RA-02** | SSR server 400s every request | SPEC-04 | S | — | RA-04 |
| **RA-03** | Drop dead font preconnects | SPEC-04 | XS | — | — |
| **RA-04** | Automated AXE gate, 4 theme cells × 2 reel states | SPEC-03 | M | RA-02 | release |
| **RA-05** | Manual a11y matrix + evidence file | SPEC-03 | M | RA-01 | release |
| **RA-06** | Scroll-driven episode auto-open | SPEC-01 | **L** | `/impeccable animate` on reduced-motion | RA-04, RA-05 |
| **RA-07** | Record the design-drift verdicts | — | XS | — | — |
| **RA-08** | §03 About — Samsung + AI SDLC | SPEC-02 | M | ~~`/impeccable layout`~~ **done** | RA-04, RA-05 |
| **RA-09** | Episode 06 metrics — honest empty state | — | S | owner figures | — |
| **RA-10** | Deploy-blocker register | — | S | owner | **deploy** |
| **RA-11** | Impeccable finish chain | — | M | RA-04…RA-09 | **deploy** |

## Suggested order

1. **RA-01, RA-03, RA-07** — mechanical, no dependencies, clears the desk.
2. **RA-02** — unblocks the browser-driven work.
3. **RA-06** — largest, changes the reel, so land it before anything measures the reel.
4. **RA-08, RA-09** — content, in parallel with RA-06.
5. **RA-04, RA-05** — the gate, after the page has stopped moving.
6. **RA-11** — hand back to impeccable.

## Escalations open with the owner / impeccable

| What | To | Why |
|---|---|---|
| Auto-open under `prefers-reduced-motion` | `/impeccable animate` | Content reveal or motion? SPEC-01 assumes "disable" so work is not blocked. |
| Focus line at 40%, and whether two episodes may briefly overlap | `/impeccable animate` | Feel, not logic. |
| Where Samsung + AI SDLC sit inside §03 | `/impeccable layout` | `BRIEF.md` §3 defines §03 as four items; this widens it. |
| Episode 06 figures | **owner** | Owner said "I will provide separate metrics later". RA-09 ships an honest gap until then. |
