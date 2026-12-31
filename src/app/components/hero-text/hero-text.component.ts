import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
} from '@angular/core';

import { Motion } from '../../directives/motion.directive';
import type { HeroScene } from '../../interfaces';

/** Scrolled this far, the reader is not waiting for the opening. */
const SCROLLED_PX = 4;
const HURRY_RATE = 4;

/** The landing text: the name, then the title and what he does. */
@Component({
  selector: 'app-hero-text',
  imports: [Motion],
  templateUrl: './hero-text.component.html',
  styleUrl: './hero-text.component.scss',
})
export class HeroText {
  readonly scene = input.required<HeroScene>();

  protected readonly nameLines = computed(() => this.scene().headline.split(' '));

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    // The rise itself is CSS, so the text arrives even if this never runs.
    afterNextRender(() => {
      // Component styles may prefix keyframe names. A finished rise is not listed.
      const rises = (element.getAnimations?.({ subtree: true }) ?? []).filter((animation) =>
        (animation as CSSAnimation).animationName?.endsWith('hero-rise'),
      );
      if (!rises.length) return;

      const hurry = () => {
        if (window.scrollY < SCROLLED_PX) return;
        stop();
        for (const rise of rises) {
          const delay = Number(rise.effect?.getTiming().delay ?? 0);
          if (Number(rise.currentTime ?? 0) < delay) rise.currentTime = delay;
          rise.playbackRate = HURRY_RATE;
        }
      };
      const stop = () => window.removeEventListener('scroll', hurry);

      window.addEventListener('scroll', hurry, { passive: true });
      destroyRef.onDestroy(stop);
      void Promise.allSettled(rises.map((rise) => rise.finished)).then(stop);
      hurry();
    });
  }
}
