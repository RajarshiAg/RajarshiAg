import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

import { FilmClock } from '../services/film-clock.service';

/** Fainter than this, focused text counts as not showing. */
const SHOWING = 0.5;
/** Where in a scene its text is fully up, for a reader who arrives by keyboard. */
const READING_POINT = 0.8;

/** Marks a section as one scene of the film. Its text reads progress from here. */
@Directive({
  selector: '[appScene]',
  exportAs: 'appScene',
  host: {
    class: 'scene',
    '(focusin)': 'bringIntoView($event.target)',
  },
})
export class Scene {
  readonly index = input.required<number>({ alias: 'appScene' });

  private readonly clock = inject(FilmClock);

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender({
      earlyRead: () => destroyRef.onDestroy(this.clock.register(this.index(), element)),
    });
  }

  /** Focus can land on a link whose scene is not showing. Show it. */
  protected bringIntoView(target: EventTarget | null): void {
    if (this.clock.mode() === 'flow') return;
    if (this.clock.chapter() !== this.index() || this.isFaded(target as Element))
      this.clock.jumpTo(this.index(), READING_POINT);
  }

  /** Text leaves at a different point in each scene, so ask the text itself. */
  private isFaded(element: Element): boolean {
    let text = element.closest<HTMLElement>('[data-motion]');
    while (text) {
      if (Number(text.style.opacity || 1) < SHOWING) return true;
      text = text.parentElement?.closest<HTMLElement>('[data-motion]') ?? null;
    }
    return false;
  }
}
