import { Component, input } from '@angular/core';

import type { EpisodeScene } from '../../interfaces';
import { FigureRow } from '../figure-row/figure-row.component';

/** The text column of one episode: its role, headline, beats and figures. */
@Component({
  selector: 'app-episode-text',
  imports: [FigureRow],
  templateUrl: './episode-text.component.html',
  styleUrl: './episode-text.component.scss',
})
export class EpisodeText {
  readonly scene = input.required<EpisodeScene>();
}
