import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Scene } from '../../directives/scene.directive';
import type { ProofScene } from '../../interfaces';
import { FilmClock } from '../../services/film-clock.service';
import { ProofText } from './proof-text.component';

@Component({
  imports: [Scene, ProofText],
  template: `<section [appScene]="1"><app-proof-text [scene]="scene" /></section>`,
})
class Host {
  readonly scene: ProofScene = {
    kind: 'proof',
    role: 'The role',
    headline: 'The claim made.',
    evidence: 'The evidence for it.',
    figures: [{ value: '8 to 6', label: 'analysts on the team' }],
  };
}

describe('ProofText', () => {
  it('shows the role, headline, evidence and figures in order', async () => {
    const clock = { register: () => () => {}, onProgress: () => () => {} };
    TestBed.configureTestingModule({ providers: [{ provide: FilmClock, useValue: clock }] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();

    const column: HTMLElement = fixture.nativeElement.querySelector('app-proof-text');
    const parts = Array.from(column.children, (child) =>
      child.textContent?.replace(/\s+/g, ' ').trim(),
    );

    expect(Array.from(column.children, (child) => child.tagName)).toEqual([
      'H2',
      'H3',
      'P',
      'APP-FIGURE-ROW',
    ]);
    expect(parts.slice(0, 3)).toEqual(['The role', 'The claim made.', 'The evidence for it.']);
    expect(parts[3]).toContain('8 to 6');
    expect(parts[3]).toContain('analysts on the team');
  });
});
