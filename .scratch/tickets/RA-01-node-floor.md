# RA-01 — Declare the Node floor

**Size** XS · **Spec** `../specs/SPEC-04-toolchain-and-ssr-host.md` · **Status** done, premise corrected

`pnpm test` died before its first test on Node 22.22.2; Angular 22 requires
22.22.3, 24.15.0 or 26.

**This ticket was written on a wrong premise.** It claimed the repo declared no
floor and shipped no `.nvmrc`. Both already existed: `engines` carried the correct
range, and `.nvmrc` pinned 24.20.0. The pnpm "Unsupported engine" warning came
from the repo's own field, not a transitive dependency. The machine was simply on
the wrong Node.

What actually needed doing, and was done:

- `@types/node` `^20.17.19` → `^22`, to match the runtime
- The README, which was the stock CLI one and told the reader to run bare
  `ng serve` / `ng build` / `ng test` — the exact failure mode the handoff warns
  about, since those skip the hooks that generate `content/profile.generated.ts`.
  Rewritten around pnpm, the Node floor and where the design contract lives.

`.nvmrc` is left at 24.20.0. It satisfies the range, and pinning down to the bare
minimum would have been a downgrade of someone's deliberate choice.
