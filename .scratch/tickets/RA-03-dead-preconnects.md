# RA-03 — Drop dead font preconnects

**Size** XS · **Spec** `../specs/SPEC-04-toolchain-and-ssr-host.md`

The builder inlines the Google Fonts CSS — verified, the output has no external
font stylesheet. But `src/index.html` still preconnects to `fonts.googleapis.com`
and `fonts.gstatic.com`. Two DNS/TLS handshakes to hosts the page never uses.

Remove both.

**Done when:** `grep -c fonts.googleapis dist/RajarshiAg/browser/index.html` is 0 — which is what plan Task 1's validate actually asked for.
