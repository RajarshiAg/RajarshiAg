import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Scene } from '../../directives/scene.directive';
import type { BeliefScene } from '../../interfaces';
import { FilmClock } from '../../services/film-clock.service';
import { BeliefText } from './belief-text.component';

@Component({
  imports: [Scene, BeliefText],
  template: `<section [appScene]="1"><app-belief-text [scene]="scene" /></section>`,
})
class Host {
  readonly scene: BeliefScene = {
    kind: 'belief',
    headline: 'Do the job by hand.',
    evidence: 'I did it first.',
  };
}

describe('BeliefText', () => {
  it('shows the headline and its evidence', async () => {
    const clock = { register: () => () => {}, onProgress: () => () => {} };
    TestBed.configureTestingModule({ providers: [{ provide: FilmClock, useValue: clock }] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('h2')?.getAttribute('aria-label')).toBe('Do the job by hand.');
    expect(element.querySelector('p')?.textContent).toContain('I did it first.');
  });
});
