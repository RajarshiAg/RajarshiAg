import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { SCENES } from '../../content/scenes.content';
import type { RundownScene } from '../../interfaces';
import { RundownText } from './rundown-text.component';

describe('RundownText', () => {
  const scene: RundownScene = {
    kind: 'rundown',
    headline: 'The headline.',
    start: 7,
    projects: [
      { name: 'First', line: 'What it does.' },
      { name: 'Second', line: 'What it does too.' },
    ],
  };

  const render = async (shown: RundownScene): Promise<HTMLElement> => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(RundownText);
    fixture.componentRef.setInput('scene', shown);
    await fixture.whenStable();
    return fixture.nativeElement;
  };

  it('numbers its projects on from the scene before', async () => {
    const el = await render(scene);

    expect(el.querySelector('ol')?.getAttribute('start')).toBe('7');
    expect(Array.from(el.querySelectorAll('.number'), (n) => n.textContent)).toEqual(['7', '8']);
    expect(Array.from(el.querySelectorAll('h3'), (n) => n.textContent)).toEqual([
      'First',
      'Second',
    ]);
    expect(el.querySelector('a')).toBeNull();
  });

  it('leads on to the same chapter of the full story', async () => {
    const link = (await render({ ...scene, more: 'See the full story' })).querySelector('a');
    const target = SCENES.findIndex((s) => s.headline === 'What I did');

    expect(link?.textContent?.trim()).toBe('See the full story');
    expect(link?.getAttribute('href')).toBe(`/full-story#scene-${target}`);
  });
});
