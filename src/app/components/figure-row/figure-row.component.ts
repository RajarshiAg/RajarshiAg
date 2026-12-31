import { Component, input } from '@angular/core';

import type { Figure } from '../../interfaces';

/** A row of results, each a value over what it measures. */
@Component({
  selector: 'app-figure-row',
  templateUrl: './figure-row.component.html',
  styleUrl: './figure-row.component.scss',
})
export class FigureRow {
  readonly figures = input.required<readonly Figure[]>();
}
