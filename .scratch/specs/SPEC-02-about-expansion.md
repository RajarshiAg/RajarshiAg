# SPEC-02 — §03 About: Samsung R&D and the AI SDLC project

**Ticket:** RA-08 · **Owner ruling (2026-09-11):** ticket both, escalate layout.

---

## Status of each half

| Half | Owner | State |
|---|---|---|
| **Content** — the words, and the labels that must survive | this spec | Ready to write |
| **Layout** — where in §03 they sit, and what §03 becomes | `/impeccable layout` | **Blocked. Do not invent.** |

`BRIEF.md` §3 defines §03 as four things: *Portrait, education, resume link,
location*, plus the `.NET` colophon from §65. Adding two career items widens
that contract. Per `CLAUDE.md` rule 1, a design question the brief does not
answer is escalated, not guessed. **Write the content file; do not place it.**

## Source — `PRODUCT.md`, transcribed, never paraphrased from memory

### Samsung R&D Institute India — PRISM Research Intern
`PRODUCT.md:58-59`. November 2022 – October 2023.

Sequence-to-sequence models and NLP dataset creation: phoneme work for
English-to-Indian-language translation, and Indian-language speech-to-text.
Built a dataset from scratch, moving model accuracy from **80% to 98.6%**;
led a team of four fellow interns.

> **Hard constraint, from the source line itself:** *"Frame as research, not
> engineering leadership — the reports were peers on an internship programme."*
> Any copy that reads as management of reports is wrong and must be rejected in review.

Also from `PRODUCT.md:61`: record **dates, not durations**, so the page does not
go stale. This is already how §03's education entries read — match them.

### AI SDLC workflow — personal project
`PRODUCT.md:129`.

Designed a workflow ION's AI engineering teams use, keeping the engineer in the
driving seat: focused human planning, spec and PRD preparation, and AI-checked
consistency up front, followed by largely unattended implementation at
senior-developer quality. Delivers **up to 60% reduction in AI cost — measured**,
with correctness pushed into the first iteration rather than into days of debugging.

> **Hard constraint, from the source line itself:** *"(personal project, not ION
> work — must be labelled as such wherever it appears)"*. The label is not a
> caveat to be tucked into a tooltip. It is on the face of the item.

> **Second hard constraint:** colleagues report doing materially more with it but
> **have not measured that**. It stays anecdotal and **must not be rendered as a
> number, a figure, or a metric tile.** Only the 60% is measured, and only that
> may carry a figure.

## Content-rule compliance

| Rule | How this obeys it |
|---|---|
| `BRIEF.md` §7 / plan Task 3 — every time-or-saving metric carries a mandatory `condition` | The 60% is a cost figure with the condition **"measured; up to"**. The type system already forces this. Do not defeat it with an empty string. |
| Plan Task 3 — `baseline: null` where no honest baseline exists | Samsung's 80% → 98.6% **has** a real baseline: use `before → after`. The 60% has none published: `baseline: null`. |
| `CLAUDE.md` rule 6a — claim no precision the figures lack | "up to 60%" keeps its *up to*. Never render it as "60% cost reduction". |
| `CLAUDE.md` rule 6b — name real systems | "Samsung R&D Institute India", "PRISM" both ship. |
| `CLAUDE.md` rule 6c — lead with engineering decisions | The SDLC item leads with the workflow decision (human plans, AI implements), not with the saving. |
| Plan Task 3 — no client names | Neither item names one. |

## Files

- `src/app/content/` — a new typed content file, or an extension of an existing one.
  Follow `beliefs.ts` / `impact.ts` shape. **Not** inline in `page.html`.
- `page.html` §03 — consumption only, and only once impeccable rules on layout.
- Content test alongside `content/reel.spec.ts`: assert the AI SDLC entry carries
  its personal-project label and that no metric anywhere carries the colleagues'
  unmeasured claim.

## Acceptance

- [ ] Both items read from a typed content file, not template literals
- [ ] Samsung copy contains no report-management framing
- [ ] AI SDLC label "personal project, not ION work" is on the item, at item weight
- [ ] The unmeasured colleague claim appears as no figure anywhere
- [ ] Dates, not durations
- [ ] Layout applied only after `/impeccable layout` answers
