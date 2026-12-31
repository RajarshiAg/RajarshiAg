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
import { TitleCard } from '../../components/title-card/title-card.component';
import { CONTACT_LINKS } from '../../content/contact.content';
import { PROFILE } from '../../content/profile.generated.content';
import { SCENE_TIMING } from '../../content/scene-timing.content';
import { SCENES } from '../../content/scenes.content';
import { Motion } from '../../directives/motion.directive';
import { Scene } from '../../directives/scene.directive';
import { sceneSpan } from '../../helpers/scene-timing.helper';
import { SCENE_PICTURES } from '../../film/scenes.film';
import { FilmClock } from '../../services/film-clock.service';
import { PageFit } from '../../services/page-fit.service';
import { SteadyZoom } from '../../services/steady-zoom.service';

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
    Scene,
    TitleCard,
  ],
  templateUrl: './journey.container.html',
  styleUrl: './journey.container.scss',
  host: {
    class: 'journey',
    '[attr.data-mode]': 'clock.mode()',
  },
})
export class Journey {
  protected readonly clock = inject(FilmClock);

  protected readonly contactLinks = CONTACT_LINKS;
  protected readonly scenes = SCENES.map((content, index) => ({
    content,
    timing: SCENE_TIMING[content.kind],
    span: sceneSpan(SCENE_TIMING[content.kind]),
    side: SCENE_PICTURES[index].side,
  }));

  private readonly probe = viewChild.required<ElementRef<HTMLElement>>('probe');

  constructor() {
    const { identity, meta } = PROFILE;
    inject(Title).setTitle(`${identity.name}, ${identity.headline}`);
    inject(Meta).updateTag({ name: 'description', content: meta.description });

    const page = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const fit = inject(PageFit);
    const zoom = inject(SteadyZoom);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const probe = this.probe().nativeElement;
      destroyRef.onDestroy(this.clock.start(probe));
      destroyRef.onDestroy(fit.watch(probe, page));
      destroyRef.onDestroy(zoom.watch());
    });
  }
}
