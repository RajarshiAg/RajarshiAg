import { Component, input } from '@angular/core';

import type { AboutScene } from '../../interfaces';
import { FigureRow } from '../figure-row/figure-row.component';

/** The text column of the about scene. Its buttons are projected after the figures. */
@Component({
  selector: 'app-about-text',
  imports: [FigureRow],
  templateUrl: './about-text.component.html',
  styleUrl: './about-text.component.scss',
})
export class AboutText {
  readonly scene = input.required<AboutScene>();
}
