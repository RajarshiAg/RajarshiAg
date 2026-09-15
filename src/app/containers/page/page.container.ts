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
import { HeroCenterpiece } from '../../components/hero-centerpiece/hero-centerpiece.component';
import { initSmoothScroll } from '../../helpers/smooth-scroll.helper';
import { ScrollPort } from '../../services/scroll-port.service';
import { ThemeService } from '../../services/theme.service';
import { SectionTracker } from '../../services/section-tracker.service';
import { prefersReducedMotion } from '../../helpers/reduced-motion.helper';
import { ABOUT } from '../../content/about.content';
import { BELIEFS } from '../../content/beliefs.content';
import { EDUCATION } from '../../content/education.content';
import { HERO_FIGURES, IMPACT } from '../../content/impact.content';
import { PROFILE } from '../../content/profile.generated.content';

@Component({
  selector: 'app-page',
  imports: [IntroLoader, AmbientLayer, Reel, SectionRule, MetricTile, Hud, Cursor, HeroCenterpiece],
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

  private readonly theme = inject(ThemeService);
  readonly themeLabel = this.theme.label;
  readonly themeMode = this.theme.mode;

  readonly pageRevealed = signal(false);

  constructor() {
    const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    if (!isBrowser || prefersReducedMotion()) {
      this.pageRevealed.set(true);
    }

    const destroyRef = inject(DestroyRef);
    inject(Title).setTitle(`${PROFILE.identity.name} — ${PROFILE.identity.headline}`);
    inject(Meta).updateTag({ name: 'description', content: PROFILE.meta.description });

    const scroll = inject(ScrollPort);
    const sectionTracker = inject(SectionTracker);

    afterNextRender(() => {
      initSmoothScroll(destroyRef, scroll);

      const sections = [
        { el: document.querySelector('.hero') as HTMLElement, number: '00', name: 'Intro' },
        {
          el: document.querySelector('#s-how')?.closest('section') as HTMLElement,
          number: '00',
          name: 'How I work',
        },
        { el: document.querySelector('#reel') as HTMLElement, number: '01', name: 'What I did' },
        {
          el: document.querySelector('#s-impact')?.closest('section') as HTMLElement,
          number: '02',
          name: 'The impact',
        },
        {
          el: document.querySelector('#s-about')?.closest('section') as HTMLElement,
          number: '03',
          name: 'About',
        },
        {
          el: document.querySelector('#s-contact')?.closest('section') as HTMLElement,
          number: '04',
          name: 'Contact',
        },
      ].filter((s): s is { el: HTMLElement; number: string; name: string } => !!s.el);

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
          '.tenet, .timeline-item, .contact-list li, .impact-grid > *',
        );
        for (const target of targets) {
          revealObserver.observe(target);
        }

        destroyRef.onDestroy(() => revealObserver.disconnect());
      }
    });
  }

  cycleTheme(): void {
    this.theme.next();
  }

  onLoaderReady(): void {
    this.pageRevealed.set(true);
  }
}
