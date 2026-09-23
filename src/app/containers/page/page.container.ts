import {
  Component,
  DestroyRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { Reel } from '../../components/reel/reel.component';
import { SectionRule } from '../../components/section-rule/section-rule.component';
import { MetricTile } from '../../components/metric-tile/metric-tile.component';
import { Hud } from '../../components/hud/hud.component';
import { Cursor } from '../../components/cursor/cursor.component';
import { AmbientLayer } from '../../components/ambient-layer/ambient-layer.component';
import { IntroLoader } from '../../components/intro-loader/intro-loader.component';
import { HeroDither } from '../../components/hero-dither/hero-dither.component';
import { TopNav } from '../../components/top-nav/top-nav.component';
import { SectionTracker } from '../../services/section-tracker.service';
import { prefersReducedMotion } from '../../helpers/reduced-motion.helper';
import { ABOUT } from '../../content/about.content';
import { BELIEFS } from '../../content/beliefs.content';
import { EDUCATION } from '../../content/education.content';
import { HERO_FIGURES, IMPACT } from '../../content/impact.content';
import { PROFILE } from '../../content/profile.generated.content';
import { EPISODES } from '../../content/reel.content';
import type { TrackedSection } from '../../interfaces';

@Component({
  selector: 'app-page',
  imports: [
    TopNav,
    HeroDither,
    IntroLoader,
    AmbientLayer,
    Reel,
    SectionRule,
    MetricTile,
    Hud,
    Cursor,
  ],
  templateUrl: './page.container.html',
  styleUrl: './page.container.scss',
})
export class Page {
  readonly profile = PROFILE;
  readonly beliefs = BELIEFS;
  readonly about = ABOUT;
  readonly education = EDUCATION;
  readonly heroFigures = HERO_FIGURES;
  readonly impact = IMPACT;

  readonly nameLines = PROFILE.identity.name.split(' ');

  private readonly reel = viewChild.required(Reel);
  readonly episodeMark = computed(() => this.reel().mark());

  readonly pageRevealed = signal(false);

  constructor() {
    const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    if (!isBrowser || prefersReducedMotion()) {
      this.pageRevealed.set(true);
    }

    const destroyRef = inject(DestroyRef);
    inject(Title).setTitle(`${PROFILE.identity.name} — ${PROFILE.identity.headline}`);
    inject(Meta).updateTag({ name: 'description', content: PROFILE.meta.description });

    const sectionTracker = inject(SectionTracker);

    afterNextRender(() => {
      const byId = (id: string) => document.getElementById(id) as HTMLElement;
      const episodes = [...document.querySelectorAll<HTMLElement>('#reel app-episode')].map(
        (el, i): TrackedSection => ({
          el,
          number: `01.${String(i + 1).padStart(2, '0')}`,
          name: EPISODES[i].title,
        }),
      );
      const sections: TrackedSection[] = [
        { el: byId('top'), number: '00', name: 'Intro' },
        { el: byId('how'), number: '00', name: 'How I work' },
        { el: byId('reel'), number: '01', name: 'What I did', parts: episodes },
        { el: byId('impact'), number: '02', name: 'The impact' },
        { el: byId('about'), number: '03', name: 'About' },
        { el: byId('contact'), number: '04', name: 'Contact' },
      ];

      sectionTracker.watch(sections, destroyRef);

      // Lazy reveal / render on scroll
      if (typeof IntersectionObserver !== 'undefined' && !prefersReducedMotion()) {
        const revealObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                entry.target.setAttribute('data-in-view', 'true');
              }
            }
          },
          { rootMargin: '0px 0px -40px 0px', threshold: 0.05 },
        );

        const targets = document.querySelectorAll(
          '.tenet, .timeline-item, .contact-list li, .impact-grid > *, .about-bio, .cta',
        );
        for (const target of targets) {
          revealObserver.observe(target);
        }

        destroyRef.onDestroy(() => revealObserver.disconnect());
      }
    });
  }

  onLoaderReady(): void {
    this.pageRevealed.set(true);
  }
}
