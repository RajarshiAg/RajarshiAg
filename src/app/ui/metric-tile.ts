import { Component, input } from '@angular/core';
import type { Metric } from '../content/types';

@Component({
  selector: 'app-metric-tile',
  templateUrl: './metric-tile.html',
  styleUrl: './metric-tile.scss',
  host: { '[attr.data-accent]': 'metric().accent ? true : null' },
})
export class MetricTile {
  readonly metric = input.required<Metric>();
}
