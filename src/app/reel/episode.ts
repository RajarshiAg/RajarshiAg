import { Component, computed, input, output } from '@angular/core';
import { MetricTile } from '../ui/metric-tile';
import type { Episode } from '../content/types';

@Component({
  selector: 'app-episode',
  imports: [MetricTile],
  templateUrl: './episode.html',
  styleUrl: './episode.scss',
  host: {
    class: 'ep',
    '[attr.data-open]': 'open()',
    '[attr.data-skipped]': 'skipped()',
    '[attr.data-instant]': 'instant()',
  },
})
export class EpisodeCard {
  readonly episode = input.required<Episode>();
  readonly index = input.required<number>();
  readonly total = input.required<number>();
  readonly open = input.required<boolean>();
  readonly skipped = input.required<boolean>();
  readonly last = input.required<boolean>();

  /** Collapse without animating, because this episode is off-screen. */
  readonly instant = input(false);

  readonly headPressed = output<void>();
  readonly skipPressed = output<void>();
  readonly nextPressed = output<void>();

  readonly mark = computed(
    () => `${String(this.index() + 1).padStart(2, '0')} / ${String(this.total()).padStart(2, '0')}`,
  );
  readonly bodyId = computed(() => `ep-body-${this.episode().id}`);
}
