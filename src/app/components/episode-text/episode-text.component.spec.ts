import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Scene } from '../../directives/scene.directive';
import type { EpisodeScene } from '../../interfaces';
import { FilmClock } from '../../services/film-clock.service';
import { EpisodeText } from './episode-text.component';

@Component({
  imports: [Scene, EpisodeText],
  template: `<section [appScene]="1"><app-episode-text [scene]="scene" /></section>`,
})
class Host {
  readonly scene: EpisodeScene = {
    kind: 'episode',
    role: 'The role',
    headline: 'The headline.',
    beats: ['First beat.', 'Second beat.'],
    figures: [{ value: '100%', label: 'of triage automated' }],
  };
}

describe('EpisodeText', () => {
  it('reads as role, headline, beats, then figures', async () => {
    const clock = { register: () => () => {}, onProgress: () => () => {} };
    TestBed.configureTestingModule({ providers: [{ provide: FilmClock, useValue: clock }] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();

    const column: HTMLElement = fixture.nativeElement.querySelector('app-episode-text');
    const read = Array.from(column.querySelectorAll('h2, h3, p, dt, dd'), (element) => [
      element.tagName,
      element.textContent?.replace(/\s+/g, ' ').trim(),
    ]);

    expect(read).toEqual([
      ['H2', 'The role'],
      ['H3', 'The headline.'],
      ['P', 'First beat.'],
      ['P', 'Second beat.'],
      ['DT', 'of triage automated'],
      ['DD', '100%'],
    ]);
  });
});
