import { Component, input } from '@angular/core';

import type { BeliefScene } from '../../interfaces';

/** One belief about how Rajarshi works, with the evidence for it. */
@Component({
  selector: 'app-belief-text',
  templateUrl: './belief-text.component.html',
  styleUrl: './belief-text.component.scss',
})
export class BeliefText {
  readonly scene = input.required<BeliefScene>();
}
