import { Component, DestroyRef, PLATFORM_ID, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { Reel } from '../reel/reel';
import { SectionRule } from '../ui/section-rule';
import { MetricTile } from '../ui/metric-tile';
import { Hud } from '../ui/hud';
import { Cursor } from '../motion/cursor';
import { AmbientLayer } from '../ui/ambient-layer';
import { IntroLoader } from '../ui/intro-loader';
import { HeroCenterpiece } from '../ui/hero-centerpiece';
import { initSmoothScroll } from '../motion/smooth-scroll';
import { ScrollPort } from '../motion/scroll-port';
import { ThemeService } from '../theme/theme';
import { SectionTracker } from '../motion/section-tracker';
import { prefersReducedMotion } from '../motion/reduced-motion';
import { ABOUT } from '../content/about';
import { BELIEFS } from '../content/beliefs';
import { EDUCATION } from '../content/education';
import { HERO_FIGURES, IMPACT } from '../content/impact';
import { PROFILE } from '../content/profile.generated';

@Component({
  selector: 'app-page',
  imports: [IntroLoader, AmbientLayer, Reel, SectionRule, MetricTile, Hud, Cursor, HeroCenterpiece],
  templateUrl: './page.html',
  styleUrl: './page.scss',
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
