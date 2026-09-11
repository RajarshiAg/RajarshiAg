# SPEC-04 — Toolchain floor and the SSR host allowlist

**Tickets:** RA-01 (Node floor) · RA-02 (allowedHosts) · RA-03 (dead preconnects)
Small, mechanical, and all three block verification rather than design.

---

## RA-01 — Node floor

`pnpm test` on this machine's own Node fails before reaching a single test:

```
Node.js version v22.22.2 detected.
The Angular CLI requires a minimum Node.js version of v22.22.3 ...
```

**Corrected 2026-09-11.** This section was written on a wrong premise. pnpm warns
(`wanted: {"node":"^22.22.3 || ^24.15.0 || >=26.0.0"}`) because **the repo's own
`engines` field** already declares it — not a transitive dependency. `.nvmrc`
already pinned 24.20.0, which satisfies the range. Nothing was missing; the
machine was on the wrong Node.

What remained:
- `@types/node` `^20.17.19` → `^22`, to match the runtime
- `README.md`, which had no "always go through pnpm" warning to sit next to — it
  was the stock CLI readme telling the reader to run bare `ng` commands.

Anyone installing the 22 line should note `nvm install 22` can land 22.22.2, one
patch below the floor.

Also: `@types/node` is `^20.17.19` while the runtime is 22. Bump to `^22` in the
same commit; it is the same class of drift.

## RA-02 — `security.allowedHosts: []`

`angular.json` sets an **empty** allowlist. Angular 22's SSRF guard reads that as
*allow nothing*, so the built server rejects itself:

```
ERROR: Bad Request ("http://localhost:4000/").
Header "host" with value "localhost:4000" is not allowed.
```

Every request, HTTP 400. The handoff's validation step `node
dist/RajarshiAg/server/server.mjs` can never pass while this stands, and RA-04
cannot drive a browser at it.

**Fix — keep the guard on.** Owner ruling: do not wildcard.

- Allow `localhost` for local verification.
- Read the deploy host from `profile.yaml` → `meta.canonicalUrl`. That field is
  **currently `null`** and is already on the deploy-blocker register (RA-10), so
  this ticket is *complete* with localhost plus a documented seam, and the real
  host lands when the domain does.
- Do **not** set `["*"]` or `true`. That disables the protection Angular added on
  purpose, on a server whose only job is to render a static page.

Consider whether the SSR server is wanted at all — the site is one prerendered
route. Dropping it would remove this problem entirely, but that is an
architecture change against the approved plan, so it is **noted, not done**.

## RA-03 — dead font preconnects

`src/index.html` carries:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
```

The Angular builder inlines the font CSS at build time — verified: the output has
no Google Fonts stylesheet link and nine inline `<style>` blocks. So these two
hints open connections to hosts the page never contacts.

Harmless but wrong, and on a page that is itself the work sample. Remove both.
Confirm afterwards that `grep -c fonts.googleapis dist/RajarshiAg/browser/index.html`
returns **0**, which is what the plan's Task 1 validate actually asked for.

## Acceptance

- [ ] A clean clone on a correct Node runs `pnpm test` and `pnpm build` with no version warning
- [ ] `node dist/RajarshiAg/server/server.mjs` serves HTTP 200 and the page contains "Auctions CMS"
- [ ] `allowedHosts` is not a wildcard
- [ ] Zero `fonts.googleapis` references in built output
