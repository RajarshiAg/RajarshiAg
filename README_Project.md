# RajarshiAg

Rajarshi Agarwal's portfolio — a single prerendered Angular page. The design is
locked in `Docs/design/framer/`; every figure traces to `PRODUCT.md`.

One portrait made of grains takes itself apart as you scroll and rebuilds as a
new picture for every scene.

## Prerequisites

**Node 22.22.3+, 24.15.0+, or 26+.** Angular 22's CLI refuses anything below
those floors and fails before running a single task. `package.json` → `engines`
declares the range; `.nvmrc` pins the version this project is developed against:

```bash
nvm use          # or: nvm install
```

If you use the 22 line instead, `nvm install 22` is not enough on its own — some
mirrors land 22.22.2, which is one patch below the floor. Ask for 22.22.3.

Package manager is **pnpm**.

```bash
pnpm install
```

## Always go through pnpm, never bare `ng`

`src/app/content/profile.generated.content.ts` is generated from `profile.yaml` and is
not in the repo. The `prebuild` / `pretest` / `prestart` hooks regenerate it.

A bare `ng build` or `ng test` skips those hooks and dies with `cannot find
module '../content/profile.generated'`. That means the hook was bypassed, not
that the file is missing. Recover with `node scripts/build-profile.mjs`.

## Commands

| Command | What it does |
|---|---|
| `pnpm start` | Dev server on http://localhost:4200 |
| `pnpm build` | Production build — SSR + prerender — into `dist/` |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm a11y` | Builds, then runs the browser checks: axe, keyboard, reflow, reduced motion, no JavaScript |
| `pnpm run serve:ssr:RajarshiAg` | Run the built SSR server |

## How the page works

- `src/app/services/film-clock.service.ts` follows the native scroll position and
  turns it into progress through each scene. Everything that moves reads it.
- `src/app/film/` draws the grains. Each file in `formations/` is one picture.
- `src/app/film/hero-look.film.ts` holds the hand-tuned dials of the landing portrait.
- `src/app/content/scenes/` holds the text of every scene. A test compares it with
  the locked design word for word.

## Deploying

`angular.json` → `projects.RajarshiAg.architect.build.options.security.allowedHosts`
is Angular's SSRF guard on the SSR server. It currently lists only the loopback
names, which is what local verification needs.

**Add the real domain to that list when one exists.** `profile.yaml` →
`meta.canonicalUrl` is `null` today; the host that lands there is the host that
belongs here. Do not replace the list with a wildcard — an empty list rejects
every request (including the server's own), and a wildcard turns the guard off.

## Further reading

- `Docs/design/framer/README.md`: the locked design
- `DESIGN.md`: the design system as built
- `Docs/design/BRIEF.md`: audience, anti-goals and content rules
- `PRODUCT.md` — the only source for every figure and its conditions
- `.scratch/` — current specs, tickets and verification evidence

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
