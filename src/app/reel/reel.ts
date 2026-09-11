import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { EpisodeCard } from './episode';
import { EPISODES } from '../content/reel';
import { EpisodeFocus } from '../motion/episode-focus';
import { ScrollPort } from '../motion/scroll-port';
import { scrollCorrection } from '../motion/scroll-correction';

@Component({
  selector: 'app-reel',
  imports: [EpisodeCard],
  templateUrl: './reel.html',
  styleUrl: './reel.scss',
})
export class Reel {
  readonly episodes = EPISODES;

  /** Exactly one open at a time. Starts at 0 on the server and on the client,
   *  so hydration finds the state it prerendered. */
  readonly openIndex = signal(0);
  readonly skipped = signal<ReadonlySet<number>>(new Set<number>());

  readonly mark = computed(
    () =>
      `${String(this.openIndex() + 1).padStart(2, '0')} / ${String(this.episodes.length).padStart(2, '0')}`,
  );

  private readonly focus = inject(EpisodeFocus);
  private readonly scroll = inject(ScrollPort);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /**
   * The episode the reader chose by hand. While this is set, scrolling does not
   * override them; it clears once the focus line reaches that episode, which is
   * the reader catching up with their own choice.
   */
  private readonly chosen = signal<number | null>(null);

  /** The episode collapsing off-screen this pass, which closes without animating. */
  readonly instantIndex = signal<number | null>(null);

  private readonly cards = viewChildren<EpisodeCard, ElementRef<HTMLElement>>(EpisodeCard, {
    read: ElementRef,
  });

  constructor() {
    effect(() => {
      const index = this.focus.index();
      if (index === null) return;

      const chosen = this.chosen();
      if (chosen === null) {
        this.showEpisode(index);
      } else if (index === chosen) {
        this.chosen.set(null);
      }
    });

    afterNextRender(() => {
      this.focus.watch(
        this.cards().map((card) => card.nativeElement),
        this.destroyRef,
      );
    });
  }

  /** The reader picked this episode: a head press, or the next control. */
  chooseEpisode(index: number): void {
    this.chosen.set(index);
    this.showEpisode(index);
  }

  skip(index: number): void {
    this.skipped.update((set) => new Set(set).add(index));
  }

  next(index: number): void {
    const target = index + 1;
    if (target >= this.episodes.length) return;
    this.chooseEpisode(target);
    this.cards()[target]?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  private showEpisode(index: number): void {
    const closing = this.openIndex();
    if (index === closing) return;

    if (!this.isBrowser) {
      this.openIndex.set(index);
      return;
    }

    const anchor = this.cards()[index]?.nativeElement;
    const closingCard = this.cards()[closing]?.nativeElement;

    // Only a collapse the reader cannot see is corrected for. One they can see,
    // they watch happen — moving the page under a visible animation would be the
    // jolt this exists to prevent.
    const offScreen = closingCard !== undefined && closingCard.getBoundingClientRect().bottom <= 0;

    if (anchor === undefined || !offScreen) {
      this.instantIndex.set(null);
      this.openIndex.set(index);
      return;
    }

    this.holdStill(anchor, anchor.getBoundingClientRect().top, index, closing);
  }

  /**
   * An episode closing above the reader shrinks the document under them, and
   * everything below jumps up. Chrome and Firefox absorb it with scroll
   * anchoring; Safari implements none, so the page is put back by hand.
   *
   * The collapse is made instant for this pass so the whole shift lands in a
   * single frame: a 320ms animated collapse measured one frame in yields a
   * fraction of the real delta and corrects for almost none of it.
   */
  private holdStill(anchor: HTMLElement, before: number, index: number, closing: number): void {
    this.instantIndex.set(closing);
    this.openIndex.set(index);

    afterNextRender(
      {
        read: () => {
          const delta = scrollCorrection(before, anchor.getBoundingClientRect().top);
          if (delta !== null) this.scroll.by(delta);
          this.instantIndex.set(null);
        },
      },
      { injector: this.injector },
    );
  }
}
