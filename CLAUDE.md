# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository purpose

This repository holds the source for the owner's personal portfolio web application, an Angular app scaffolded at the repo root.

- Framework: Angular 22 (standalone components, zoneless change detection, SSR + prerendering/SSG via `@angular/ssr`)
- Language: TypeScript 6.0.x (Angular 22's compiler currently requires `typescript >=6.0 <6.1`; TypeScript 7 is not yet supported by Angular)
- Package manager: pnpm
- Test runner: Vitest (via `ng test`)

## Project structure

Everything under `src/app` lives in one of these directories. Put new code in the
one that matches, and follow the file-naming pattern — the suffix is how the kind
of a file is read at a glance.

- `components/` — reusable components, one directory each, four files:
  `<name>.component.ts`, `.html`, `.scss`, `.spec.ts`. The template and the
  stylesheet are always separate files, never inline.
- `containers/` — the page that composes the components. `<name>.container.*`,
  same four files.
- `directives/` — attribute directives, `<name>.directive.ts` (+ spec).
- `helpers/` — pure functions usable from more than one place,
  `<name>.helper.ts` (+ spec). No DI, no state.
- `interfaces/` — one shape per file, `<name>.interface.ts`, re-exported from
  `interfaces/index.ts` so a consumer needing several writes one import.
- `film/` — the grain engine: framework-free TypeScript, no Angular imports.
  `<name>.film.ts` (+ spec). `formations/<name>.formation.ts` holds one picture
  each, a pure function of grain number, seeds and scroll progress.
- `types/` — type declarations only, `<name>.d.ts`.
- `services/` — injectables, `<name>.service.ts` (+ spec), `@Service()`.
- `content/` — the site's copy and figures as typed constants,
  `<name>.content.ts`. Data, not logic; PRODUCT.md governs the values.
- `styles/` — the global stylesheets. `colors.scss` holds every colour and
  `variables.scss` every other token; both are declarations, so they are loaded
  exactly once from `src/styles.scss` and reached everywhere else through
  `var(--token)`. `_mixins.scss` holds breakpoints and media-query mixins, emits
  nothing, and is the one file a component `@use`s.

Component stylesheets must not `@use` `colors.scss` or `variables.scss` — that
copies the `:root` blocks into every component's stylesheet. Use `var(--token)`.

## Common commands

- `pnpm start` / `ng serve` — run the dev server (http://localhost:4200)
- `pnpm build` / `ng build` — production build (SSR + prerendering) to `dist/`
- `pnpm test` / `ng test` — run unit tests (Vitest)
- `ng generate component <name>` — scaffold a new component
- `node dist/RajarshiAg/server/server.mjs` — run the built SSR server

## Coding Best Practices

- Follow DRY (Don't Repeat Yourself): extract shared logic instead of duplicating it
- Follow KISS (Keep It Simple, Stupid): prefer the simplest solution that satisfies the requirement; avoid unnecessary complexity
- Follow SOLID principles:
  - Single Responsibility: each component, service, and function should do one thing
  - Open/Closed: open for extension, closed for modification
  - Liskov Substitution: subtypes must be usable wherever their base type is expected
  - Interface Segregation: prefer small, focused interfaces over large general-purpose ones
  - Dependency Inversion: depend on abstractions, not concrete implementations
- Keep functions and files small and focused; split up code that handles multiple concerns
- Favor composition over inheritance
- Write self-documenting code with clear naming instead of relying on comments

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain
- Create explicit interfaces/types for known data shapes instead of defaulting to `unknown`; reserve `unknown` for genuinely unknown or external data

## Angular Best Practices

- Always use standalone components over NgModules
- Always keep a component's template and stylesheet in separate files from its TypeScript file
- Keep interface and type definitions in their own files, separate from component/service logic
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Do NOT set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly. `OnPush` is the default in Angular v22+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

### Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `model()` for two-way bound properties with `[(prop)]` syntax instead of pairing `input()` with `output()`
- Use `computed()` for derived state
- Use `linkedSignal()` for state derived from multiple reactive sources that must stay synchronized
- Prefer Signal Forms (`@angular/forms/signals`) for new forms. They are stable in Angular v22+ and provide signal-based state, type-safe field access, and schema-based validation
- When not using Signal Forms, prefer Reactive forms instead of Template-driven ones
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- When using external templates/styles, use paths relative to the component TS file.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.

## Services

- Design services around a single responsibility
- Use the `providedIn: 'root'` option for singleton services
- Prefer the `@Service` decorator over `@Injectable({providedIn: 'root'})` for new singleton services (Angular v22+)
- Use the `inject()` function instead of constructor injection

## Design authority (impeccable → ECC handoff)

The visual and UX design of this app is decided outside ECC, by the `impeccable`
skill, and is already complete. ECC lifecycle skills (`/feature-dev`, `/plan`,
`/tdd-workflow`, `/quality-gate`, `/verification-loop`, `/code-review`) own the
build, tests, review, and verification — they do NOT re-derive design.

**The locked design is `Docs/design/framer/`. Start with its `README.md`.** It
decides layout, type, colour, motion and copy, and it wins wherever the older
documents below disagree with it.

**The older documents, for background:**

- `Docs/design/BRIEF.md` — the confirmed design contract: section spine, episode
  model, motion system, states, anti-goals, and the content constraints. Treat
  its §4 anti-goals and §7 constraints as hard acceptance criteria.
- `Docs/reference/DIRECTION.md` — pinned palette, type, and motion references.
- `PRODUCT.md` — the only source of truth for every figure and its conditions.
- `profile.yaml` — identity and contact data.

**Rules for ECC skills operating in this repo:**

1. A design question that `BRIEF.md` does not answer is escalated to the user
   with the suggestion to run the matching impeccable command
   (`/impeccable bolder|quieter|typeset|layout|animate|colorize`). Do not invent
   a visual answer, and do not treat impeccable's decisions as open for revision.
2. `feature-dev` phases 1–4 (Discovery, Exploration, Clarifying Questions,
   Architecture Design) are already satisfied by `BRIEF.md` for UI work. Enter at
   phase 5 (Implementation) and cite the brief section each piece implements.
3. Never invent a figure, date, client name, belief statement, or an
   accent colour that has not been contrast-checked. See `BRIEF.md` §7.
4. Accessibility is an acceptance criterion, not a review nicety: WCAG 2.2 AA
   and clean AXE on every theme × accent combination.
6. **Feedback already given on the design comps — do not regress into it.**
   Three corrections were earned from review of earlier drafts and are binding:
   - Do not claim precision the figures do not have (no "as recorded", "exact",
     or similar). Show `before → after` where a truthful baseline exists; say so
     plainly where none does.
   - Name real systems, stacks, and ownership percentages. Abstracted headings
     like "the analyst workspace" in place of "Auctions CMS" were rejected.
   - Lead with Rajarshi's engineering decisions, not with the domain. The domain
     is context in one or two sentences; the page is about what he built and the
     judgment calls he made. Domain exposition crowding out the work was rejected.
   `Docs/design/mocks/reel.html` already embodies all three — match it.

5. After the build lands, hand back to impeccable for finish:
   `impeccable detect --json <targets>` → `/impeccable audit` → one bounded
   `/impeccable polish` → `/impeccable document` (writes `DESIGN.md`).

# Skill & Agent Hierarchy

## Role boundaries & authority

- **ECC (Everything Claude Code)** — scope is limited to file generation, build
  integrity, dependency checks, and environment setup. ECC is FORBIDDEN from
  deciding visual styling, typography, component layout, or animation
  architecture.
- **Impeccable** — the SOLE authority for frontend UI, CSS layout, spacing
  tokens, micro-interactions, and visual structure. Every frontend modification
  adheres strictly to `DESIGN.md` and uses Impeccable's design primitives.
- **Taste skill** — the active negative-constraint filter. It automatically
  rejects generic AI defaults: stock Inter, purple/cyan gradients, centered
  generic card grids, arbitrary rounded rectangles, and uninspired hero
  patterns.

## Conflict resolution

- When an ECC workflow or automated test pattern conflicts with an Impeccable
  aesthetic decision or a Taste constraint, **Impeccable + Taste take absolute
  precedence**.
- Do not create boilerplate abstraction layers or test suites around simple CSS
  components unless explicitly commanded.
