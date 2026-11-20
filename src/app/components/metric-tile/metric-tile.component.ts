import { Component, input } from '@angular/core';
import type { Metric } from '../../interfaces';

@Component({
  selector: 'app-metric-tile',
  templateUrl: './metric-tile.component.html',
  styleUrl: './metric-tile.component.scss',
  host: { '[attr.data-accent]': 'metric().accent ? true : null' },
})
export class MetricTile {
  readonly metric = input.required<Metric>();
}
