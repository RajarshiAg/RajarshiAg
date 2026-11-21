import {
  Component,
  DestroyRef,
  ElementRef,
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
import { publishHeight } from '../../helpers/publish-height.helper';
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
  private readonly hudFooter = viewChild.required<ElementRef<HTMLElement>>('hudFooter');
  readonly episodeMark = computed(() => this.reel().mark());

  readonly pageRevealed = signal(false);

  readonly parsedCredentials = computed(() => {
    const raw = this.profile.identity.credentials;
    const parts = raw.split(/\s*·\s*/);
    return {
      lead: parts[0] || raw,
      tokens: parts.slice(1),
    };
  });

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
      publishHeight(this.hudFooter().nativeElement, '--hud-h', destroyRef);

      const byId = (id: string) => document.getElementById(id) as HTMLElement;
      // On the reel's stage every episode sits in the same place, so position
      // is read from the markers spanning each one's stretch of the track.
      // Under reduced motion the reel is a plain stack and the cards are read.
      const parts = prefersReducedMotion() ? '#reel app-episode' : '#reel .segment';
      const episodes = [...document.querySelectorAll<HTMLElement>(parts)].map(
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

  onWordPointerMove(event: PointerEvent): void {
    const target = event.currentTarget as HTMLElement | null;
    if (!target) return;
    const rect = target.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const normX = ((x / rect.width) - 0.5) * 2;
      const normY = ((y / rect.height) - 0.5) * 2;
      target.style.setProperty('--word-tilt-x', `${-normY * 16}deg`);
      target.style.setProperty('--word-tilt-y', `${normX * 18}deg`);
      target.style.setProperty('--word-trans-x', `${normX * 6}px`);
      target.style.setProperty('--word-trans-y', `${normY * 4}px`);
    }
  }

  onWordPointerLeave(event: PointerEvent): void {
    const target = event.currentTarget as HTMLElement | null;
    if (!target) return;
    target.style.removeProperty('--word-tilt-x');
    target.style.removeProperty('--word-tilt-y');
    target.style.removeProperty('--word-trans-x');
    target.style.removeProperty('--word-trans-y');
  }
}
