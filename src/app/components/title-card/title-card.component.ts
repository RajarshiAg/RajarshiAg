import { Component, computed, input } from '@angular/core';

import type { TitleScene } from '../../interfaces';

/** A generous average width of one Outfit letter, to fit a title to a phone. */
const EM_PER_LETTER = 0.52;

/** A chapter's name alone, on one line. */
@Component({
  selector: 'app-title-card',
  templateUrl: './title-card.component.html',
  styleUrl: './title-card.component.scss',
})
export class TitleCard {
  readonly scene = input.required<TitleScene>();

  protected readonly widthInEm = computed(() => this.scene().headline.length * EM_PER_LETTER);
}
