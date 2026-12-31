import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';

import { GrainFilm } from '../../components/grain-film/grain-film.component';
import { ScrollWords } from '../../components/scroll-words/scroll-words.component';
import { SCENES, SCENE_SPANS } from '../../content/scenes.content';
import { Motion } from '../../directives/motion.directive';
import { Scene } from '../../directives/scene.directive';
import { SCENE_PICTURES } from '../../film/scenes.film';
import { FilmClock } from '../../services/film-clock.service';
import { PageFit } from '../../services/page-fit.service';
import type { SceneKind } from '../../types/scene-kind';
import type { TextMotion } from '../../types/text-motion';

/** Scene progress over which each kind of headline lights up. */
const HEADLINE_WINDOWS: Readonly<Record<SceneKind, readonly [number, number]>> = {
  // Before the scene starts: the name is fully lit when the page opens.
  hero: [-0.5, -0.2],
  belief: [0.08, 0.48],
  title: [0.1, 0.4],
  episode: [0.08, 0.27],
  proof: [0.08, 0.4],
  about: [0.08, 0.4],
  contact: [0.08, 0.4],
};

/** The first and last scenes have no scroll on one side, so they must not fade there. */
const COLUMN_MOTIONS: Readonly<Partial<Record<SceneKind, TextMotion>>> = {
  hero: 'heroName',
  contact: 'finale',
};

@Component({
  selector: 'app-journey',
  imports: [GrainFilm, Motion, Scene, ScrollWords],
  templateUrl: './journey.container.html',
  styleUrl: './journey.container.scss',
  host: {
    class: 'journey',
    '[attr.data-mode]': 'clock.mode()',
  },
})
export class Journey {
  protected readonly clock = inject(FilmClock);

  protected readonly scenes = SCENES.map((scene, index) => ({
    headline: scene.headline,
    span: SCENE_SPANS[scene.kind],
    motion: COLUMN_MOTIONS[scene.kind] ?? 'column',
    window: HEADLINE_WINDOWS[scene.kind],
    side: SCENE_PICTURES[index].side,
  }));

  private readonly probe = viewChild.required<ElementRef<HTMLElement>>('probe');

  constructor() {
    const page = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const fit = inject(PageFit);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const probe = this.probe().nativeElement;
      destroyRef.onDestroy(this.clock.start(probe));
      destroyRef.onDestroy(fit.watch(probe, page));
    });
  }
}
