import { Component, computed, input } from '@angular/core';

import type { TitleScene } from '../../interfaces';
import { ScrollWords } from '../scroll-words/scroll-words.component';

/** A generous average width of one Outfit letter, to fit a title to a phone. */
const EM_PER_LETTER = 0.52;

/** A chapter's name alone, on one line. */
@Component({
  selector: 'app-title-card',
  imports: [ScrollWords],
  templateUrl: './title-card.component.html',
  styleUrl: './title-card.component.scss',
})
export class TitleCard {
  readonly scene = input.required<TitleScene>();
  /** The largest size on a phone, in the design's pixels. */
  readonly phoneSize = input(64);

  protected readonly widthInEm = computed(() => this.scene().headline.length * EM_PER_LETTER);
}
