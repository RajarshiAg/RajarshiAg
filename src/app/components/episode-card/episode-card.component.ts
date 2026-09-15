import { Component, ElementRef, computed, input, output, viewChild } from '@angular/core';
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
  },
})
export class EpisodeCard {
  readonly marker = viewChild.required<ElementRef<HTMLElement>>('marker');

  readonly episode = input.required<Episode>();
  readonly index = input.required<number>();
  readonly total = input.required<number>();
  readonly open = input.required<boolean>();
  readonly last = input.required<boolean>();

  /** Collapse without animating, because this episode is off-screen. */
  readonly instant = input(false);

  readonly headPressed = output<void>();
  readonly nextPressed = output<void>();

  readonly mark = computed(
    () => `${String(this.index() + 1).padStart(2, '0')} / ${String(this.total()).padStart(2, '0')}`,
  );
  readonly bodyId = computed(() => `ep-body-${this.episode().id}`);
}
