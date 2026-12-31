import { Component, input } from '@angular/core';

import type { ProofScene } from '../../interfaces';
import { FigureRow } from '../figure-row/figure-row.component';

/** The text column of a proof scene: one claim, its evidence and its figures. */
@Component({
  selector: 'app-proof-text',
  imports: [FigureRow],
  templateUrl: './proof-text.component.html',
  styleUrl: './proof-text.component.scss',
})
export class ProofText {
  readonly scene = input.required<ProofScene>();
}
