# RA-01 — Pin the Node floor

**Size** XS · **Spec** `../specs/SPEC-04-toolchain-and-ssr-host.md`

`pnpm test` dies before the first test on this machine: Node 22.22.2, Angular CLI
demands 22.22.3. The repo declares no `engines` and ships no `.nvmrc`, so the
next person hits the same wall the handoff hit.

- `package.json` → `"engines": { "node": "^22.22.3 || ^24.15.0 || >=26.0.0" }`
- `.nvmrc` → `22.22.3`
- `@types/node` `^20.17.19` → `^22`
- One README line beside the existing pnpm warning

The handoff said `nvm install 22`. Not enough — that can land 22.22.2. Pin the patch.

**Done when:** a clean clone on a correct Node runs `pnpm test` and `pnpm build` with no engine warning.
