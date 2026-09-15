import { DestroyRef, Service, signal } from '@angular/core';
import { prefersReducedMotion } from '../helpers/reduced-motion.helper';

/** Where the focus line sits, as a percentage of viewport height.
 * Tuned to 35% so episodes remain open and stable as the reader scrolls through them,
 * only advancing when the next episode header reaches the reading line. */
const FOCUS_LINE_PCT = 35;

/** How thick the line is. A band, because a zero-height root never intersects. */
const BAND_PCT = 1;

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
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = elements.indexOf(entry.target as HTMLElement);
          if (index !== -1) this.index.set(index);
        }
      },
      { rootMargin: `-${FOCUS_LINE_PCT}% 0px -${100 - FOCUS_LINE_PCT - BAND_PCT}% 0px` },
    );

    for (const element of elements) observer.observe(element);
    destroyRef.onDestroy(() => observer.disconnect());
  }
}
