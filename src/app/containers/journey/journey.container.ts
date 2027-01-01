import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

import { AboutText } from '../../components/about-text/about-text.component';
import { AutoplayButton } from '../../components/autoplay-button/autoplay-button.component';
import { BeliefText } from '../../components/belief-text/belief-text.component';
import { ChapterFooter } from '../../components/chapter-footer/chapter-footer.component';
import { ContactText } from '../../components/contact-text/contact-text.component';
import { EpisodeText } from '../../components/episode-text/episode-text.component';
import { GrainFilm } from '../../components/grain-film/grain-film.component';
import { HeroText } from '../../components/hero-text/hero-text.component';
import { JourneyActions } from '../../components/journey-actions/journey-actions.component';
import { JourneyNav } from '../../components/journey-nav/journey-nav.component';
import { ProofText } from '../../components/proof-text/proof-text.component';
import { RundownText } from '../../components/rundown-text/rundown-text.component';
import { TitleCard } from '../../components/title-card/title-card.component';
import { Motion } from '../../directives/motion.directive';
import { Scene } from '../../directives/scene.directive';
import type { PagePlace } from '../../interfaces';
import { sceneSpan } from '../../helpers/scene-timing.helper';
import { Arrival } from '../../services/arrival.service';
import { AutoScroll } from '../../services/auto-scroll.service';
import { FilmClock } from '../../services/film-clock.service';
import { PageFit } from '../../services/page-fit.service';
import { SteadyZoom } from '../../services/steady-zoom.service';
import { STORY_PAGE } from '../../services/story-page.token';

/** One page of scenes. The route decides which. */
@Component({
  selector: 'app-journey',
  imports: [
    AboutText,
    AutoplayButton,
    BeliefText,
    ChapterFooter,
    ContactText,
    EpisodeText,
    GrainFilm,
    HeroText,
    JourneyActions,
    JourneyNav,
    Motion,
    ProofText,
    RundownText,
    Scene,
    TitleCard,
  ],
  templateUrl: './journey.container.html',
  styleUrl: './journey.container.scss',
  providers: [FilmClock, AutoScroll, PageFit],
  host: {
    class: 'journey',
    '[attr.data-mode]': 'clock.mode()',
  },
})
export class Journey {
  protected readonly clock = inject(FilmClock);

  private readonly page = inject(STORY_PAGE);

  protected readonly scenes = this.page.scenes.map((content, index) => ({
    content,
    timing: this.page.timing[content.kind],
    span: sceneSpan(this.page.timing[content.kind]),
    side: this.page.pictures[index].side,
  }));

  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  private readonly probe = viewChild.required<ElementRef<HTMLElement>>('probe');

  constructor() {
    inject(Title).setTitle(this.page.title);
    inject(Meta).updateTag({ name: 'description', content: this.page.description });

    const page = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const fit = inject(PageFit);
    const zoom = inject(SteadyZoom);
    const destroyRef = inject(DestroyRef);
    const arrivals = inject(Arrival);
    const arrival = arrivals.place(this.page);

    afterNextRender(() => {
      const probe = this.probe().nativeElement;
      destroyRef.onDestroy(this.clock.start(probe));
      destroyRef.onDestroy(fit.watch(probe, page));
      destroyRef.onDestroy(zoom.watch());
      if (arrival) this.arrive(arrival);
      destroyRef.onDestroy(() => arrivals.leave(this.page, this.clock.place));
    });
  }

  private arrive({ scene, at }: PagePlace): void {
    scrollTo({ top: 0, behavior: 'instant' });
    // The link that was pressed is gone, so the keyboard carries on from the new page.
    this.main().nativeElement.focus({ preventScroll: true });
    // By the first frame the page has settled on its layout.
    const stop = this.clock.onFrame(() => {
      stop();
      this.clock.jumpTo(scene, at, true);
    });
  }
}
