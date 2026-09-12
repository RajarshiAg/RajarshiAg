# RA-11 — Impeccable finish chain

**Size** M · **Blocked by** RA-04 … RA-09 · `CLAUDE.md` rule 5

Once the page has stopped moving, hand design back:

```
impeccable detect --json <targets>
/impeccable audit
/impeccable polish      # one bounded pass
/impeccable document    # writes DESIGN.md
```

Carry these into the audit as known open items rather than letting it rediscover them:
- reduced-motion behaviour for auto-open (RA-06)
- §03 layout with two new items (RA-08)
- episode 06's empty figure state (RA-09)

**Note for this session:** no `impeccable` or `ecc` skill is installed here. Only
`session-start-hook` is. This chain needs the session that owns those skills.

**Done when:** `DESIGN.md` exists and the audit's findings are closed or ticketed.
