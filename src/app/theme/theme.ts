import { DOCUMENT, PLATFORM_ID, Service, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/** Strictly two theme modes per owner instruction: dark and light (no auto). */
export type ThemeMode = 'light' | 'dark';

const KEY = 'theme-mode';
const CYCLE: ThemeMode[] = ['light', 'dark'];

@Service()
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly mode = signal<ThemeMode>(this.read());

  /** 'LIGHT' | 'DARK' — what the footer HUD and toggle print. */
  readonly label = () => this.mode().toUpperCase();

  constructor() {
    effect(() => this.apply(this.mode()));
  }

  next(): void {
    const current = this.mode();
    this.mode.set(current === 'dark' ? 'light' : 'dark');
  }

  private read(): ThemeMode {
    if (!this.isBrowser) return 'dark';
    try {
      const v = localStorage.getItem(KEY);
      return v === 'light' || v === 'dark' ? v : 'dark';
    } catch {
      // Storage blocked. Dark face is the default fallback.
      return 'dark';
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
