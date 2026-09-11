import { DOCUMENT, PLATFORM_ID, Service, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/** `null` is the un-stamped system state — the document carries no data-theme. */
export type ThemeMode = 'light' | 'dark' | null;

const KEY = 'theme-mode';
const CYCLE: ThemeMode[] = [null, 'light', 'dark'];

@Service()
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly mode = signal<ThemeMode>(this.read());

  /** 'AUTO' | 'LIGHT' | 'DARK' — what the footer HUD prints. */
  readonly label = () => (this.mode() ?? 'auto').toUpperCase();

  constructor() {
    effect(() => this.apply(this.mode()));
  }

  next(): void {
    this.mode.set(CYCLE[(CYCLE.indexOf(this.mode()) + 1) % CYCLE.length]);
  }

  private read(): ThemeMode {
    if (!this.isBrowser) return null;
    try {
      const v = localStorage.getItem(KEY);
      return v === 'light' || v === 'dark' ? v : null;
    } catch {
      // Storage blocked. The system face is the correct fallback.
      return null;
    }
  }

  private apply(mode: ThemeMode): void {
    if (!this.isBrowser) return;
    const root = this.doc.documentElement;
    if (mode) {
      root.setAttribute('data-theme', mode);
    } else {
      root.removeAttribute('data-theme');
    }
    try {
      if (mode) localStorage.setItem(KEY, mode);
      else localStorage.removeItem(KEY);
    } catch {
      // Nothing to do — the choice simply will not persist.
    }
  }
}
