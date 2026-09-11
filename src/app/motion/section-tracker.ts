import { DestroyRef, PLATFORM_ID, Service, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface ActiveSection {
  number: string;
  name: string;
}

/**
 * Tracks the active section in the viewport for the fixed HUD readout (W4).
 */
@Service()
export class SectionTracker {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly current = signal<ActiveSection>({ number: '00', name: 'Intro' });

  watch(
    sections: readonly { el: HTMLElement; number: string; name: string }[],
    destroyRef: DestroyRef,
  ): void {
    if (!this.isBrowser || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const match = sections.find((s) => s.el === entry.target);
            if (match) {
              this.current.set({ number: match.number, name: match.name });
            }
          }
        }
      },
      { rootMargin: '-15% 0px -65% 0px' },
    );

    for (const s of sections) {
      observer.observe(s.el);
    }

    destroyRef.onDestroy(() => observer.disconnect());
  }
}
