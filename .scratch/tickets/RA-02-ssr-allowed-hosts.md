# RA-02 — SSR server rejects every request

**Size** S · **Spec** `../specs/SPEC-04-toolchain-and-ssr-host.md` · **Blocks** RA-04

`angular.json` sets `security.allowedHosts: []`. Angular 22's SSRF guard reads
empty as *allow nothing*:

```
ERROR: Bad Request ("http://localhost:4000/").
Header "host" with value "localhost:4000" is not allowed.
```

HTTP 400 on every request. The handoff's own validation step cannot pass.

Owner ruling: **keep the guard on, do not wildcard.** Allow `localhost`; take the
real host from `profile.yaml` → `meta.canonicalUrl`, which is `null` today and is
already on RA-10.

**Done when:** `node dist/RajarshiAg/server/server.mjs` returns 200 and the body contains "Auctions CMS", and `allowedHosts` is not a wildcard.
