# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository purpose

This repository holds the source for the owner's personal portfolio web application, an Angular app scaffolded at the repo root.

- Framework: Angular 22 (standalone components, zoneless change detection, SSR + prerendering/SSG via `@angular/ssr`)
- Language: TypeScript 6.0.x (Angular 22's compiler currently requires `typescript >=6.0 <6.1`; TypeScript 7 is not yet supported by Angular)
- Package manager: pnpm
- Test runner: Vitest (via `ng test`)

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
