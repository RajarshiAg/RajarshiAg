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
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /**
   * The episode the reader chose by hand. While this is set, scrolling does not
   * override them; it clears once the focus line reaches that episode, which is
   * the reader catching up with their own choice.
   */
  private readonly chosen = signal<number | null>(null);

  private readonly cards = viewChildren<EpisodeCard, ElementRef<HTMLElement>>(EpisodeCard, {
    read: ElementRef,
  });

  constructor() {
    effect(() => {
      const index = this.focus.index();
      if (index === null) return;

      const chosen = this.chosen();
      if (chosen === null) {
        this.reveal(index);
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

  open(index: number): void {
    this.chosen.set(index);
    this.reveal(index);
  }

  skip(index: number): void {
    this.skipped.update((set) => new Set(set).add(index));
  }

  next(index: number): void {
    const target = index + 1;
    if (target >= this.episodes.length) return;
    this.open(target);
    this.cards()[target]?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  private reveal(index: number): void {
    if (index === this.openIndex()) return;

    const anchor = this.isBrowser ? this.cards()[index]?.nativeElement : undefined;
    const before = anchor?.getBoundingClientRect().top;

    this.openIndex.set(index);

    if (anchor !== undefined && before !== undefined) this.holdStill(anchor, before);
  }

  /**
   * Opening one episode closes another, and a collapse above the reader shrinks
   * the document under them. Put the episode being opened back where it sat —
   * Safari has no scroll anchoring to do it for us, and BRIEF.md §4 forbids
   * moving the reader without asking.
   */
  private holdStill(anchor: HTMLElement, before: number): void {
    afterNextRender(
      {
        read: () => {
          const delta = scrollCorrection(before, anchor.getBoundingClientRect().top);
          if (delta !== null) scrollBy(0, delta);
        },
      },
      { injector: this.injector },
    );
  }
}
