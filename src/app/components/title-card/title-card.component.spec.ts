import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Scene } from '../../directives/scene.directive';
import type { TitleScene } from '../../interfaces';
import { FilmClock } from '../../services/film-clock.service';
import { TitleCard } from './title-card.component';

@Component({
  imports: [Scene, TitleCard],
  template: `<section [appScene]="1">
    <app-title-card [scene]="scene" [phoneSize]="54" />
  </section>`,
})
class Host {
  readonly scene: TitleScene = { kind: 'title', headline: 'The impact' };
}

describe('TitleCard', () => {
  it('names the chapter and passes its phone size to the styles', async () => {
    const clock = { register: () => () => {}, onProgress: () => () => {} };
    TestBed.configureTestingModule({ providers: [{ provide: FilmClock, useValue: clock }] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const heading: HTMLElement = fixture.nativeElement.querySelector('h2');

    expect(heading.getAttribute('aria-label')).toBe('The impact');
    expect(heading.style.getPropertyValue('--phone-size')).toBe('3.375rem');
  });
});
