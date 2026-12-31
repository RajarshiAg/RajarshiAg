import { Component, input } from '@angular/core';

import { Motion } from '../../directives/motion.directive';
import type { BeliefScene } from '../../interfaces';
import { ScrollWords } from '../scroll-words/scroll-words.component';

/** One belief about how Rajarshi works, with the evidence for it. */
@Component({
  selector: 'app-belief-text',
  imports: [Motion, ScrollWords],
  templateUrl: './belief-text.component.html',
  styleUrl: './belief-text.component.scss',
})
export class BeliefText {
  readonly scene = input.required<BeliefScene>();
}
