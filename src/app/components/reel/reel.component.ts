import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { EpisodeCard } from '../episode-card/episode-card.component';
import { EPISODES } from '../../content/reel.content';
import { ScrollPort } from '../../services/scroll-port.service';
import { prefersReducedMotion } from '../../helpers/reduced-motion.helper';
import { cssLength, pinLine } from '../../helpers/pin-line.helper';
import {
  episodeAt,
  holdProgress,
  innerScroll,
  layoutTrack,
  type Track,
} from '../../helpers/reel-track.helper';
import type { EpisodeStage } from '../../types/episode-stage';

/**
 * The reel (BRIEF.md §3, §6): the work as a sequence, one episode open at a time.
 *
 * With motion allowed it is a scroll track under a sticky stage. The stage sits
 * below the section rule; the open episode fills it, the next one's head waits
 * at its bottom edge, and the next episode opens once the reader has scrolled
 * far enough to read the open one to its end and hold on it. The track's
 * height is fixed by those distances, so opening an episode never changes the
 * page's height — nothing jumps, and nothing has to correct the scroll.
 *
 * Without motion (reduced motion, no JavaScript, the server render) it is a
 * plain stack, every episode open.
 */
@Component({
  selector: 'app-reel',
  imports: [EpisodeCard],
  templateUrl: './reel.component.html',
  styleUrl: './reel.component.scss',
  host: {
    '[class.staged]': 'staged()',
    '[style.height.px]': 'track()?.height ?? null',
  },
})
export class Reel {
  readonly episodes = EPISODES;

  /** The episode being read. Starts at 0 on the server and on the client, so
   *  hydration finds the state it prerendered. */
  readonly openIndex = signal(0);

  readonly mark = computed(
    () =>
      `${String(this.openIndex() + 1).padStart(2, '0')} / ${String(this.episodes.length).padStart(2, '0')}`,
  );

  private readonly scroll = inject(ScrollPort);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly cardComponents = viewChildren(EpisodeCard);
  private readonly cards = viewChildren<EpisodeCard, ElementRef<HTMLElement>>(EpisodeCard, {
    read: ElementRef,
  });
  private readonly segments = viewChildren<ElementRef<HTMLElement>>('segment');
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');

  /** The reel runs as a scroll track. Browser-only, and only with motion allowed. */
  readonly staged = signal(false);

  /**
   * Every episode open at once, for the reader who asked for less movement
   * (`/impeccable animate`, 2026-09-11) — the same state BRIEF.md §5 gives the
   * reader without JavaScript. Nothing ever collapses, so nothing ever shifts.
   */
  readonly allOpen = signal(false);

  /**
   * Episodes the reader has closed by hand while `allOpen` stands, so a head
   * press can still change something and `aria-expanded` stays a control
   * (`/impeccable audit`, P1).
   */
  private readonly closed = signal<ReadonlySet<number>>(new Set<number>());

  /** The stage's height and the hold distance, measured together: both follow
   *  the viewport. */
  private readonly room = signal<{ stage: number; hold: number } | null>(null);

  /** The track, laid out from what is measured; `null` until all of it is. */
  readonly track = computed<Track | null>(() => {
    const room = this.room();
    if (!this.staged() || room === null) return null;
    const cards = this.cardComponents();
    const pins = cards.map((card) => card.pinHeight());
    const heads = cards.map((card) => card.headHeight());
    if (pins.some((h) => h === null) || heads.some((h) => h === null)) return null;
    return layoutTrack({
      pins: pins as number[],
      heads: heads as number[],
      stage: room.stage,
      hold: room.hold,
    });
  });

  constructor() {
    afterNextRender(() => {
      if (prefersReducedMotion()) {
        this.allOpen.set(true);
        return;
      }
      this.staged.set(true);
      this.measureRoom();
      this.followScroll();
    });
  }

  /** Is this episode's body revealed? The one answer the template asks for. */
  isOpen(index: number): boolean {
    if (this.allOpen()) return !this.closed().has(index);
    return this.openIndex() === index;
  }

  /** Where this episode stands on the stage; `null` when there is no stage. */
  stageOf(index: number): EpisodeStage | null {
    if (!this.staged()) return null;
    const open = this.openIndex();
    if (index === open) return 'open';
    if (index === open + 1) return 'next';
    return index < open ? 'past' : 'future';
  }

  /** How far down the stage this episode's head waits: its bottom edge. */
  waitingOffset(index: number): number | null {
    const room = this.room();
    const head = this.cardComponents()[index]?.headHeight();
    if (!this.staged() || room === null || head == null) return null;
    return room.stage - head;
  }

  /** How much of the stage this episode shows while open: all of it, less the
   *  next episode's waiting head. */
  roomOf(index: number): number | null {
    if (index === this.episodes.length - 1) return this.room()?.stage ?? null;
    return this.waitingOffset(index + 1);
  }

  /** The segment marker's place in the track. */
  segmentTop(index: number): number | null {
    return this.track()?.starts[index] ?? null;
  }

  segmentHeight(index: number): number | null {
    return this.track()?.distances[index] ?? null;
  }

  /** A head press. On the stage it takes the reader to that episode; under
   *  `allOpen` it closes or reopens its own. */
  chooseEpisode(index: number): void {
    if (this.allOpen()) {
      this.closed.update((set) => {
        const next = new Set(set);
        if (next.has(index)) next.delete(index);
        else next.add(index);
        return next;
      });
      return;
    }
    if (this.staged()) {
      this.goTo(index);
      return;
    }
    this.openIndex.set(index);
  }

  /** A head took keyboard focus: bring its episode onto the stage, so focus is
   *  never left on an episode the reader cannot see (WCAG 2.4.11). */
  focusEpisode(index: number): void {
    if (this.staged() && index !== this.openIndex()) this.goTo(index);
  }

  next(index: number): void {
    const target = index + 1;
    if (target >= this.episodes.length) return;

    if (this.staged()) {
      this.goTo(target);
      return;
    }

    // Reveal only, never close: `next` sends the reader to its target.
    this.closed.update((set) => {
      if (!set.has(target)) return set;
      const next = new Set(set);
      next.delete(target);
      return next;
    });
    if (!this.allOpen()) this.openIndex.set(target);

    // Through the port, never straight at the DOM: Lenis owns the scroll
    // position while it runs.
    const card = this.cards()[target]?.nativeElement;
    if (card !== undefined) this.scroll.to(card);
  }

  /** Scroll to the start of an episode's stretch of the track, where it opens. */
  private goTo(index: number): void {
    const segment = this.segments()[index]?.nativeElement;
    if (segment !== undefined) this.scroll.to(segment);
  }

  private measureRoom(): void {
    if (typeof ResizeObserver === 'undefined') return;
    const stage = this.stage().nativeElement;
    // The stage is sized in svh, so this fires on every viewport resize too —
    // which is when the hold, also in svh, changes.
    const observer = new ResizeObserver(() =>
      this.room.set({ stage: stage.clientHeight, hold: cssLength('--ep-hold') }),
    );
    observer.observe(stage);
    this.destroyRef.onDestroy(() => observer.disconnect());
  }

  /**
   * Once per frame the page moves (Lenis's clock, through `ScrollPort`): pick
   * the open episode from the distance scrolled into the track, and publish
   * each episode's inner scroll and hold progress to its CSS.
   */
  private followScroll(): void {
    const ref = effect(
      () => {
        this.scroll.y();
        const track = this.track();
        if (track === null) return;

        const progress = pinLine() - this.host.getBoundingClientRect().top;
        this.openIndex.set(episodeAt(progress, track.starts));

        this.cards().forEach(({ nativeElement: card }, index) => {
          card.style.setProperty('--ep-scroll', `${innerScroll(progress, track, index)}px`);
          card.style.setProperty('--ep-hold-p', holdProgress(progress, track, index).toFixed(3));
        });
      },
      { injector: this.injector },
    );
    this.destroyRef.onDestroy(() => ref.destroy());
  }
}
