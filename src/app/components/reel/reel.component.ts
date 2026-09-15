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
import { EpisodeCard } from '../episode-card/episode-card.component';
import { EPISODES } from '../../content/reel.content';
import { EpisodeFocus } from '../../services/episode-focus.service';
import { ScrollPort } from '../../services/scroll-port.service';
import { scrollCorrection } from '../../helpers/scroll-correction.helper';
import { prefersReducedMotion } from '../../helpers/reduced-motion.helper';

@Component({
  selector: 'app-reel',
  imports: [EpisodeCard],
  templateUrl: './reel.component.html',
  styleUrl: './reel.component.scss',
})
export class Reel {
  readonly episodes = EPISODES;

  /** Exactly one open at a time. Starts at 0 on the server and on the client,
   *  so hydration finds the state it prerendered. */
  readonly openIndex = signal(0);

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

  private readonly cardComponents = viewChildren(EpisodeCard);
  private readonly cards = viewChildren<EpisodeCard, ElementRef<HTMLElement>>(EpisodeCard, {
    read: ElementRef,
  });

  /**
   * Every episode open at once, for the reader who asked for less movement
   * (`/impeccable animate`, 2026-09-11).
   *
   * Auto-open used to be switched off under reduced motion, which left that
   * reader scrolling the whole reel past six collapsed titles — less of the
   * product, not less of the motion. Opening everything is BRIEF.md §5's own
   * answer for the reader without JavaScript, and it earns its place here for
   * the same reason: nothing ever collapses, so nothing ever shifts under them,
   * and the reel is read end to end by scrolling alone.
   */
  readonly allOpen = signal(false);

  /**
   * Episodes the reader has closed by hand while `allOpen` stands.
   *
   * Without this a head press could not change anything: every head reported
   * `aria-expanded="true"` and pressing one was inert (`/impeccable audit`,
   * P1). The set is consulted only in that mode — with auto-open running,
   * `openIndex` is still the whole story.
   */
  private readonly closed = signal<ReadonlySet<number>>(new Set<number>());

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
      if (prefersReducedMotion()) {
        this.allOpen.set(true);
        return;
      }

      this.focus.watch(
        this.cardComponents().map((card) => card.marker().nativeElement),
        this.destroyRef,
      );
    });
  }

  /** Is this episode's body revealed? The one answer the template asks for. */
  isOpen(index: number): boolean {
    if (this.allOpen()) return !this.closed().has(index);
    return this.openIndex() === index;
  }

  /** A head press: reveal this episode, or — if it already stands open under
   *  `allOpen` — close it. Only a press may close; `next` never can. */
  chooseEpisode(index: number): void {
    // With every episode already open, a press can only mean "close this one".
    // Nothing else moves, so the scroll compensation below is neither needed
    // nor wanted.
    if (this.allOpen() && this.isOpen(index)) {
      this.closed.update((set) => new Set(set).add(index));
      return;
    }

    this.revealEpisode(index);
  }

  /** Reveal an episode, never close one. Under `allOpen` this is a no-op for an
   *  episode already open — which is what `next` needs: it scrolls to its
   *  target, so collapsing that target would strand the reader. */
  private revealEpisode(index: number): void {
    if (this.allOpen()) {
      this.closed.update((set) => {
        if (!set.has(index)) return set;
        const next = new Set(set);
        next.delete(index);
        return next;
      });
      return;
    }

    this.chosen.set(index);
    this.showEpisode(index);
  }

  next(index: number): void {
    const target = index + 1;
    if (target >= this.episodes.length) return;
    this.revealEpisode(target);

    // Through the port, never straight at the DOM: Lenis owns the scroll
    // position while it runs, and its own `behavior: 'smooth'` would have
    // animated straight through the reduced-motion reset.
    const card = this.cards()[target]?.nativeElement;
    if (card !== undefined) this.scroll.to(card);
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
