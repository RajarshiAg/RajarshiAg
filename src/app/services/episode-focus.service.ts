import { DestroyRef, Injector, Service, effect, inject, signal } from '@angular/core';
import { ScrollPort } from './scroll-port.service';
import { lastReached, pinLine } from '../helpers/pin-line.helper';
import { prefersReducedMotion } from '../helpers/reduced-motion.helper';

/**
 * Reports which episode currently holds the reader's attention, so the reel can
 * open it (BRIEF.md §6): the last one whose top has reached the pin line, where
 * an open episode holds. `null` means none has yet — the reader is above the
 * reel, or nothing is being watched.
 *
 * Read from position on every frame the page moves, through `ScrollPort` like
 * the HUD — not from an observer, which only fires on a crossing and so stepped
 * over whole episodes on a fast scroll.
 *
 * Reporting is all this does. Whether the reel acts on the report is the reel's
 * decision, because an explicit choice by the reader has to outrank a scroll.
 */
@Service()
export class EpisodeFocus {
  private readonly port = inject(ScrollPort);
  private readonly injector = inject(Injector);

  readonly index = signal<number | null>(null);

  /**
   * Watch `episodes` — the card hosts, in reel order. Browser-only; call from
   * `afterNextRender`. Does nothing under reduced motion, where the reader has
   * asked the page to stop changing under them.
   */
  watch(episodes: readonly HTMLElement[], destroyRef: DestroyRef): void {
    if (prefersReducedMotion()) return;

    const update = () => {
      const index = lastReached(episodes, pinLine());
      this.index.set(index === -1 ? null : index);
    };

    update();

    // `port.y` changes at most once per frame, on Lenis's own clock.
    const ref = effect(
      () => {
        this.port.y();
        update();
      },
      { injector: this.injector },
    );

    destroyRef.onDestroy(() => ref.destroy());
  }
}
