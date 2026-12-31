import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

import { TEXT_MOTION } from '../content/text-motion.content';
import { interpolate } from '../helpers/keyframes.helper';
import { FilmClock } from '../services/film-clock.service';
import type { TextMotion } from '../types/text-motion';
import { Scene } from './scene.directive';

/** Below this opacity text cannot be seen, so it must not take clicks either. */
const UNSEEN = 0.01;

/** Moves an element with its scene's progress. Styles are written straight to
 *  the element, so a scroll frame never runs change detection. `styles/film.scss` overrules
 *  them while the page is laid out as a plain flow. */
@Directive({
  selector: '[appMotion]',
  host: { 'data-motion': '' },
})
export class Motion {
  readonly motion = input.required<TextMotion>({ alias: 'appMotion' });

  constructor() {
    const { style, dataset } = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const clock = inject(FilmClock);
    const scene = inject(Scene);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const { stops, opacity, y } = TEXT_MOTION[this.motion()];
      const stop = clock.onProgress(scene.index(), (progress) => {
        const shown = interpolate(progress, stops, opacity);
        style.opacity = shown.toFixed(3);
        style.transform = `translateY(${interpolate(progress, stops, y).toFixed(2)}px)`;
        dataset['unseen'] = String(shown < UNSEEN);
      });
      destroyRef.onDestroy(stop);
    });
  }
}
