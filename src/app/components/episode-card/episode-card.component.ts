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

@Component({
  selector: 'app-episode',
  imports: [MetricTile],
  templateUrl: './episode-card.component.html',
  styleUrl: './episode-card.component.scss',
  host: {
    class: 'ep',
    '[attr.data-open]': 'open()',
    '[attr.data-instant]': 'instant()',
    '[style.--pin-h.px]': 'pinHeight()',
  },
})
export class EpisodeCard {
  private readonly pin = viewChild.required<ElementRef<HTMLElement>>('pin');

  readonly episode = input.required<Episode>();
  readonly index = input.required<number>();
  readonly total = input.required<number>();
  readonly open = input.required<boolean>();
  readonly last = input.required<boolean>();

  /** Open or close without animating, because this episode is above the pin
   *  line, out of the reader's sight. */
  readonly instant = input(false);

  readonly headPressed = output<void>();
  readonly nextPressed = output<void>();

  readonly mark = computed(
    () => `${String(this.index() + 1).padStart(2, '0')} / ${String(this.total()).padStart(2, '0')}`,
  );
  readonly bodyId = computed(() => `ep-body-${this.episode().id}`);

  /** The pinned block's height, so a block taller than the viewport can pin at
   *  its bottom edge instead of the pin line. `null` until measured. */
  readonly pinHeight = signal<number | null>(null);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const pin = this.pin().nativeElement;
      const observer = new ResizeObserver(() => this.pinHeight.set(pin.offsetHeight));
      observer.observe(pin);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
