import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Scene } from '../../directives/scene.directive';
import type { AboutScene } from '../../interfaces';
import { FilmClock } from '../../services/film-clock.service';
import { AboutText } from './about-text.component';

@Component({
  imports: [Scene, AboutText],
  template: `<section [appScene]="1">
    <app-about-text [scene]="scene"><button type="button">Act</button></app-about-text>
  </section>`,
})
class Host {
  readonly scene: AboutScene = {
    kind: 'about',
    role: 'About',
    headline: 'What I build.',
    evidence: 'Who it is for.',
    learning: 'Still learning.',
    figures: [{ value: 'SRM Institute', label: 'B.Tech' }],
  };
}

describe('AboutText', () => {
  it('shows the text, the figures and then the projected buttons', async () => {
    const clock = { register: () => () => {}, onProgress: () => () => {} };
    TestBed.configureTestingModule({ providers: [{ provide: FilmClock, useValue: clock }] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();

    const column: HTMLElement = fixture.nativeElement.querySelector('app-about-text');
    const parts = Array.from(column.children, (child) =>
      child.textContent?.replace(/\s+/g, ' ').trim(),
    );

    expect(Array.from(column.children, (child) => child.tagName)).toEqual([
      'H2',
      'H3',
      'P',
      'P',
      'APP-FIGURE-ROW',
      'DIV',
    ]);
    expect(parts.slice(0, 4)).toEqual([
      'About',
      'What I build.',
      'Who it is for.',
      'Still learning.',
    ]);
    expect(parts[4]).toContain('SRM Institute');
    expect(parts[4]).toContain('B.Tech');
    expect(parts[5]).toBe('Act');
  });
});
