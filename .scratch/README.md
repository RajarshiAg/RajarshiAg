# .scratch — planning for the portfolio reel, post-handoff

> **Picking this up fresh?** Start at
> `.claude/plans/portfolio-reel-verification.HANDOFF.md`. It states what is done,
> what is left, and which skill unblocks each remaining item.

Prepared 2026-09-11 from `.claude/plans/portfolio-reel-build.HANDOFF.md`.
**Tracked on `claude/nice-fermi-rthx7i`.** None of it ships to the built site — it is
the working set for the next build session, kept in the repo so that session inherits it.

```
README.md                  you are here
VERIFICATION-REPORT.md     what was actually run today, and what it found
specs/                     four specs — the substance
tickets/BOARD.md           the board, with order and escalations
tickets/RA-*.md            eleven tickets
```

## Headline

The handoff's biggest unknown is resolved: **`pnpm build` works.** Tests are
26/26 green, the SSR + prerender build succeeds, and all seven episodes reach the
served DOM. The feared `viewChild.required` SSR trip **did not happen** — no
fallback needed, close that concern.

The **palette drift check is clear.** Every hex in the republished specimen
matches the code exactly. That was the load-bearing one.

What is left is a real gate, one genuine defect, and one design item the owner
has now reopened.

## Read in this order

1. `VERIFICATION-REPORT.md` — the evidence
2. `tickets/BOARD.md` — the eleven tickets and the order
3. `specs/SPEC-01` if you are building the reel change; `SPEC-03` if you are building the gate

## Decisions taken with the owner on 2026-09-11

| Question | Ruling |
|---|---|
| Scroll auto-open vs click-only | **Build it** per `BRIEF.md` §6, **and** escalate refinement to `/impeccable animate` |
| The single ~90% figure across two extraction episodes | **Stays on 05.** Owner supplies 06's figures later; 06 ships an honest empty state |
| Samsung + AI SDLC in §03 | **Both in.** Content now, layout escalated to `/impeccable layout` |
| Republished six-episode Structure artifact | **Plan wins, artifact stale.** Seven episodes stand |
| SSR `allowedHosts` | **Keep the guard on**, allow localhost, real host from `canonicalUrl` |

## Environment note for whoever picks this up

Machine Node is **22.22.2**; Angular 22 CLI refuses anything below **22.22.3**.
Today's run used a scratchpad-local 22.22.3 that dies with this session. RA-01
pins it properly. Until RA-01 lands, nothing runs on a fresh checkout.

Also: **no `impeccable` or `ecc` skill is installed in this session** — only
`session-start-hook`. Every escalation above needs the session that owns those
skills. Same for `batch-grill`, which was not available either.

And the handoff's standing warning still holds: **always go through pnpm, never
bare `ng`.** `content/profile.generated.ts` is gitignored and only the
`pre*` hooks create it.
