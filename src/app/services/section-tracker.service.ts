import { DestroyRef, PLATFORM_ID, Service, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { ActiveSection } from '../interfaces';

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
    if (!this.isBrowser) return;

    let queued = false;
    const update = () => {
      queued = false;
      const readingLine = window.innerHeight * 0.35;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 50;

      let active = sections[0];

      if (atBottom) {
        // At the very bottom of the page, the last section is active
        active = sections[sections.length - 1];
      } else {
        for (const s of sections) {
          const rect = s.el.getBoundingClientRect();
          if (rect.top <= readingLine && rect.bottom > 0) {
            active = s;
          }
        }
      }

      if (active) {
        // When inside the reel section, track the individual active episode
        if (active.el.id === 'reel') {
          const openEp = active.el.querySelector<HTMLElement>('.ep[data-open="true"]');
          if (openEp) {
            const titleEl = openEp.querySelector<HTMLElement>('.ep-title');
            const markEl = openEp.querySelector<HTMLElement>('.ep-mark');
            const epTitle = titleEl?.textContent?.trim();
            const markText = markEl?.textContent?.trim()?.split('/')[0]?.trim();
            if (epTitle) {
              this.current.set({
                number: markText ? `01.${markText}` : '01',
                name: epTitle,
              });
              return;
            }
          }
        }

        this.current.set({ number: active.number, name: active.name });
      }
    };

    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    // Also observe DOM changes within reel to catch episode transitions
    const reelEl = sections.find((s) => s.el.id === 'reel')?.el;
    let mutObserver: MutationObserver | null = null;
    if (reelEl && typeof MutationObserver !== 'undefined') {
      mutObserver = new MutationObserver(() => update());
      mutObserver.observe(reelEl, {
        attributes: true,
        subtree: true,
        attributeFilter: ['data-open'],
      });
    }

    destroyRef.onDestroy(() => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (mutObserver) mutObserver.disconnect();
    });
  }
}
