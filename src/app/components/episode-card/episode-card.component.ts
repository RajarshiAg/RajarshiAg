import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { MetricTile } from '../metric-tile/metric-tile.component';
import type { Episode } from '../../interfaces';
import type { EpisodeStage } from '../../types/episode-stage';

@Component({
  selector: 'app-episode',
  imports: [MetricTile],
  templateUrl: './episode-card.component.html',
  styleUrl: './episode-card.component.scss',
  host: {
    class: 'ep',
    '[attr.data-open]': 'open()',
    '[attr.data-stage]': 'stage()',
    '[style.--ep-waiting.px]': 'waitingOffset()',
    '[style.--ep-room.px]': 'room()',
  },
})
export class EpisodeCard {
  private readonly pin = viewChild.required<ElementRef<HTMLElement>>('pin');
  private readonly head = viewChild.required<ElementRef<HTMLElement>>('head');

  readonly episode = input.required<Episode>();
  readonly index = input.required<number>();
  readonly total = input.required<number>();
  readonly open = input.required<boolean>();
  readonly last = input.required<boolean>();

  /** Where this episode stands on the reel's stage; `null` when the reel is a
   *  plain stack. */
  readonly stage = input<EpisodeStage | null>(null);

  /** How far down the stage the head waits while this episode is next up. */
  readonly waitingOffset = input<number | null>(null);

  /** How much of the stage this episode may show while open: down to where the
   *  next head waits. */
  readonly room = input<number | null>(null);

  readonly headPressed = output<void>();
  readonly headFocused = output<void>();
  readonly nextPressed = output<void>();

  readonly mark = computed(
    () => `${String(this.index() + 1).padStart(2, '0')} / ${String(this.total()).padStart(2, '0')}`,
  );
  readonly bodyId = computed(() => `ep-body-${this.episode().id}`);

  /** Head and body together, and the head alone: what the reel lays its track
   *  out from. `null` until measured. */
  readonly pinHeight = signal<number | null>(null);
  readonly headHeight = signal<number | null>(null);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const pin = this.pin().nativeElement;
      const head = this.head().nativeElement;
      const observer = new ResizeObserver(() => {
        this.pinHeight.set(pin.offsetHeight);
        this.headHeight.set(head.offsetHeight);
      });
      observer.observe(pin);
      observer.observe(head);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
