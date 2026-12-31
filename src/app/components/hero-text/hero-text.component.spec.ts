import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';

import { Scene } from '../../directives/scene.directive';
import type { HeroScene } from '../../interfaces';
import { FilmClock } from '../../services/film-clock.service';
import { HeroText } from './hero-text.component';

@Component({
  imports: [Scene, HeroText],
  template: `<section [appScene]="0"><app-hero-text [scene]="scene" /></section>`,
})
class Host {
  readonly scene: HeroScene = {
    kind: 'hero',
    headline: 'Rajarshi Agarwal',
    title: 'Applied AI Engineer',
    otherTitles: 'Platform owner',
    subhead: 'I design AI systems.',
  };
}

describe('HeroText', () => {
  async function render() {
    const clock = { register: () => () => {}, onProgress: () => () => {} };
    TestBed.configureTestingModule({ providers: [{ provide: FilmClock, useValue: clock }] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  afterEach(() => {
    Reflect.deleteProperty(HTMLElement.prototype, 'getAnimations');
    vi.unstubAllGlobals();
  });

  it('reads the name as one heading over two lines', async () => {
    const page = await render();
    const heading = page.querySelector('h1')!;

    expect(page.querySelectorAll('h1')).toHaveLength(1);
    expect(heading.textContent?.trim()).toBe('Rajarshi Agarwal');
    expect(Array.from(heading.querySelectorAll('.line'), (s) => s.textContent)).toEqual([
      'Rajarshi',
      'Agarwal',
    ]);
  });

  it('shows the titles and subhead', async () => {
    const texts = Array.from((await render()).querySelectorAll('p'), (p) => p.textContent);

    expect(texts).toEqual(['Applied AI Engineer', 'Platform owner', 'I design AI systems.']);
  });

  it('hurries the opening once the reader scrolls', async () => {
    const rise = {
      animationName: '_ngcontent-a_hero-rise',
      currentTime: 0,
      playbackRate: 1,
      effect: { getTiming: () => ({ delay: 550 }) },
      finished: new Promise(() => {}),
    };
    Object.assign(HTMLElement.prototype, { getAnimations: () => [rise] });
    vi.stubGlobal('scrollY', 0);
    await render();

    window.dispatchEvent(new Event('scroll'));
    expect(rise.playbackRate).toBe(1);

    vi.stubGlobal('scrollY', 4);
    window.dispatchEvent(new Event('scroll'));
    expect([rise.currentTime, rise.playbackRate]).toEqual([550, 4]);
  });
});
