import { Service, inject } from '@angular/core';

import { FilmClock } from './film-clock.service';

/** Room a centred column must leave free, in pixels: the menu's height above and below. */
const CLEARANCE = 112;

/** Lays the page out as a plain flow when a scene's text cannot fit the stage. */
@Service({ autoProvided: false })
export class PageFit {
  private readonly clock = inject(FilmClock);

  /** Re-decides whenever sizes or fonts change. `probe` is as tall as the stage. */
  watch(probe: HTMLElement, page: HTMLElement): () => void {
    let watching = true;
    const measure = () => {
      if (watching) this.measure(probe, page);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(probe);
    // A film's length is fixed, so larger text shows only on the columns themselves.
    for (const column of page.querySelectorAll('.column')) observer.observe(column);
    void document.fonts?.ready.then(measure);
    measure();
    return () => {
      watching = false;
      observer.disconnect();
    };
  }

  private measure(probe: HTMLElement, page: HTMLElement): void {
    const room = probe.offsetHeight - CLEARANCE;
    // offsetHeight ignores transforms, so moving text reads the same in both modes.
    const fits = Array.from(page.querySelectorAll<HTMLElement>('.column')).every(
      (column) => column.offsetHeight <= room,
    );
    this.clock.mode.set(fits ? 'film' : 'flow');
  }
}
