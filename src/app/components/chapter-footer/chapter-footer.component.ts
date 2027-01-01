import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  viewChild,
} from '@angular/core';

import { FilmClock } from '../../services/film-clock.service';
import { STORY_PAGE } from '../../services/story-page.token';

/** The chapter's name and how far through the page the reader is. */
@Component({
  selector: 'app-chapter-footer',
  templateUrl: './chapter-footer.component.html',
  styleUrl: './chapter-footer.component.scss',
  host: {
    // The headings already say all of this.
    'aria-hidden': 'true',
  },
})
export class ChapterFooter {
  private readonly clock = inject(FilmClock);
  private readonly line = viewChild.required<ElementRef<HTMLElement>>('line');

  private readonly pictures = inject(STORY_PAGE).pictures;
  protected readonly name = computed(() => this.pictures[this.clock.chapter()]?.name ?? '');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const { style } = this.line().nativeElement;
      let drawn = 0;
      // Written on the element so scrolling never runs change detection.
      destroyRef.onDestroy(
        this.clock.onFrame(() => {
          if (this.clock.total === drawn) return;
          drawn = this.clock.total;
          style.transform = `scaleX(${drawn})`;
        }),
      );
    });
  }
}
