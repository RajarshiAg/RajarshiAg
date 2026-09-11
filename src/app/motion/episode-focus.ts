import { DestroyRef, Service, signal } from '@angular/core';
import { prefersReducedMotion } from './reduced-motion';

/** Where the focus line sits, as a fraction of viewport height. */
const FOCUS_LINE = 0.4;

/**
 * Reports which episode currently holds the reader's attention, so the reel can
 * open it (BRIEF.md §6). `null` means no episode does — above the reel, below
 * it, or before the observer has run.
 *
 * Reporting is all this does. Whether the reel acts on the report is the reel's
 * decision, because an explicit choice by the reader has to outrank a scroll.
 */
@Service()
export class EpisodeFocus {
  readonly index = signal<number | null>(null);

  /**
   * Watch `elements` and report the one crossing the focus line. Browser-only;
   * call from `afterNextRender`. Does nothing under reduced motion, where the
   * reader has asked the page to stop changing under them.
   */
  watch(elements: readonly HTMLElement[], destroyRef: DestroyRef): void {
    if (prefersReducedMotion()) return;

    const top = Math.round(FOCUS_LINE * 100);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = elements.indexOf(entry.target as HTMLElement);
          if (index !== -1) this.index.set(index);
        }
      },
      { rootMargin: `-${top}% 0px -${100 - top - 1}% 0px` },
    );

    for (const element of elements) observer.observe(element);
    destroyRef.onDestroy(() => observer.disconnect());
  }
}
