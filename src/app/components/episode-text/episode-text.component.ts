import { Component, computed, input } from '@angular/core';

import { Motion } from '../../directives/motion.directive';
import type { EpisodeScene } from '../../interfaces';
import type { TextMotion } from '../../types/text-motion';
import { FigureRow } from '../figure-row/figure-row.component';
import { ScrollWords } from '../scroll-words/scroll-words.component';

/** The text column of one episode: its role, headline, beats and figures. */
@Component({
  selector: 'app-episode-text',
  imports: [FigureRow, Motion, ScrollWords],
  templateUrl: './episode-text.component.html',
  styleUrl: './episode-text.component.scss',
})
export class EpisodeText {
  readonly scene = input.required<EpisodeScene>();

  protected readonly beatMotions = computed<readonly TextMotion[]>(() =>
    this.scene().beats.length === 2 ? ['beat1', 'lastOfTwo'] : ['beat1', 'beat2', 'beat3'],
  );
}
