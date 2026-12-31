import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  viewChildren,
} from '@angular/core';

import { Scene } from '../../directives/scene.directive';
import { interpolate } from '../../helpers/keyframes.helper';
import { FilmClock } from '../../services/film-clock.service';

const DIM = 0.35;
/** A word's ramp overlaps its neighbours, and is never too short to be seen. */
const OVERLAP = 1.6;
const SHORTEST_RAMP = 0.03;
/** The word lands before it is fully lit. */
const LANDED = 0.6;
const DROP_EM = 0.55;
const TILT_DEG = 5;

/** A heading whose words rise and light up one after another with the scroll. */
@Component({
  selector: '[appScrollWords]',
  templateUrl: './scroll-words.component.html',
  styleUrl: './scroll-words.component.scss',
  host: { '[attr.aria-label]': 'text()' },
})
export class ScrollWords {
  readonly text = input.required<string>({ alias: 'appScrollWords' });
  readonly from = input(0.1);
  readonly to = input(0.45);

  protected readonly words = computed(() => this.text().split(' '));

  private readonly spans = viewChildren<ElementRef<HTMLElement>>('word');

  constructor() {
    const clock = inject(FilmClock);
    const scene = inject(Scene);
    const destroyRef = inject(DestroyRef);

    // Styles are only ever written in the browser, so served words are all visible.
    afterNextRender(() => {
      const styles = this.spans().map((span) => span.nativeElement.style);
      const step = (this.to() - this.from()) / styles.length;
      const length = Math.max(step * OVERLAP, SHORTEST_RAMP);
      const written: string[] = [];
      const stop = clock.onProgress(scene.index(), (progress) => {
        styles.forEach((style, word) => {
          const lit = this.from() + step * word;
          const opacity = interpolate(
            progress,
            [lit - length, lit, lit + length],
            [0, DIM, 1],
          ).toFixed(3);
          const away = interpolate(progress, [lit - length, lit + length * LANDED], [1, 0]);
          const transform = `translateY(${(away * DROP_EM).toFixed(3)}em) rotate(${(away * TILT_DEG).toFixed(2)}deg)`;
          const value = `${opacity} ${transform}`;
          if (written[word] === value) return;
          written[word] = value;
          style.opacity = opacity;
          style.transform = transform;
        });
      });
      destroyRef.onDestroy(stop);
    });
  }
}
