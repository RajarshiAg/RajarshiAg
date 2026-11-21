import { DestroyRef, Injector, PLATFORM_ID, Service, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ScrollPort } from './scroll-port.service';
import { lastReached, pinLine } from '../helpers/pin-line.helper';
import type { ActiveSection, TrackedSection } from '../interfaces';

/**
 * Tracks the active section in the viewport for the fixed HUD readout (W4).
 *
 * Driven by `ScrollPort`, not by a `scroll` listener of its own: the readout has
 * to agree with the position the page is actually being drawn at, and reading
 * `window.scrollY` on a separate listener does not guarantee that.
 *
 * The reading line is the pin line, so a section takes over as its rule
 * reaches the one pinned above it. The reel's episodes are read the same way,
 * through the segment markers that span each episode's stretch of its track.
 *
 * Episodes are still read by position, not by which one is open: under reduced
 * motion every episode is open at once, and a readout keyed to open state sat
 * on the first episode for the whole reel.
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
      const line = pinLine();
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
  const index = lastReached(
    sections.map((section) => section.el),
    line,
  );
  return sections[Math.max(0, index)];
}

/** The part lying across the line, if any: the last to reach it — the rule the
 *  reel opens episodes by — provided it has not yet scrolled past. Between
 *  parts (above the first episode, below the last) there is none, and the
 *  section names itself. */
function spanning(parts: readonly TrackedSection[], line: number): TrackedSection | undefined {
  const part =
    parts[
      lastReached(
        parts.map((p) => p.el),
        line,
      )
    ];
  return part && part.el.getBoundingClientRect().bottom > line ? part : undefined;
}
