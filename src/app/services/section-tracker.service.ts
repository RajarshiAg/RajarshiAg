import { DestroyRef, Injector, PLATFORM_ID, Service, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ScrollPort } from './scroll-port.service';
import type { ActiveSection, TrackedSection } from '../interfaces';

/** The reading line, as a fraction of viewport height — the same 35% the reel's
 *  episode focus line sits at, so the readout agrees with what the reel opens. */
const READING_LINE = 0.35;

/**
 * Tracks the active section in the viewport for the fixed HUD readout (W4).
 *
 * Driven by `ScrollPort`, not by a `scroll` listener of its own: the readout has
 * to agree with the position the page is actually being drawn at, and reading
 * `window.scrollY` on a separate listener does not guarantee that.
 *
 * Episodes are read by position, like every other section — not by which one is
 * open. Open state lags the reader (a fast scroll steps over the reel's focus
 * band) and, under reduced motion, every episode is open at once; either way a
 * readout keyed to it sat on the first episode for the whole reel.
 */
@Service()
export class SectionTracker {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly port = inject(ScrollPort);
  private readonly injector = inject(Injector);

  readonly current = signal<ActiveSection>({ number: '00', name: 'Intro' });

  watch(sections: readonly TrackedSection[], destroyRef: DestroyRef): void {
    if (!this.isBrowser || sections.length === 0) return;

    const update = () => {
      const doc = document.documentElement;
      const atBottom = innerHeight + scrollY >= doc.scrollHeight - 50;
      const line = innerHeight * READING_LINE;
      const section = atBottom ? sections[sections.length - 1] : reached(sections, line);
      const part = section.parts && spanning(section.parts, line);
      const { number, name } = part ?? section;
      this.current.set({ number, name });
    };

    update();

    // `port.y` changes at most once per frame — Lenis emits once per frame it
    // moves, and on resize — so this needs no rAF coalescing of its own.
    const ref = effect(
      () => {
        this.port.y();
        update();
      },
      { injector: this.injector },
    );

    // Not a scroll listener: an episode opened or closed by a press moves the
    // episodes below it without the page scrolling, and nothing else reports
    // that here.
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => update());
    for (const section of sections) {
      if (section.parts) observer?.observe(section.el);
    }

    destroyRef.onDestroy(() => {
      ref.destroy();
      observer?.disconnect();
    });
  }
}

/** The last section whose top has reached the line — the one being read, since
 *  sections follow on from one another. Before any has, the first. */
function reached(sections: readonly TrackedSection[], line: number): TrackedSection {
  let found = sections[0];
  for (const section of sections) {
    if (section.el.getBoundingClientRect().top <= line) found = section;
  }
  return found;
}

/** The part lying across the line, if any. Between parts — above the first
 *  episode, below the last — there is none, and the section names itself. */
function spanning(parts: readonly TrackedSection[], line: number): TrackedSection | undefined {
  return parts.find((part) => {
    const rect = part.el.getBoundingClientRect();
    return rect.top <= line && rect.bottom > line;
  });
}
