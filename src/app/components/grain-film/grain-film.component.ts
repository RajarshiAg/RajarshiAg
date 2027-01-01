import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';

import { playFilm } from '../../film/film-player.film';
import { FilmClock } from '../../services/film-clock.service';
import { STORY_PAGE } from '../../services/story-page.token';

/** The grain field behind the page. Decoration only: every word is in the page itself. */
@Component({
  selector: 'app-grain-film',
  templateUrl: './grain-film.component.html',
  styleUrl: './grain-film.component.scss',
  host: {
    'aria-hidden': 'true',
    '[attr.data-mode]': 'clock.mode()',
  },
})
export class GrainFilm {
  protected readonly clock = inject(FilmClock);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly veil = viewChild.required<ElementRef<HTMLElement>>('veil');
  private readonly labels = viewChild.required<ElementRef<HTMLElement>>('labels');

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const { pictures } = inject(STORY_PAGE);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const labels = Array.from(this.labels().nativeElement.children) as HTMLElement[];
      destroyRef.onDestroy(
        playFilm(
          host,
          this.canvas().nativeElement,
          labels,
          this.veil().nativeElement,
          pictures,
          this.clock,
        ),
      );
    });
  }
}
