import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Scene } from '../../directives/scene.directive';
import { FilmClock } from '../../services/film-clock.service';
import { ScrollWords } from './scroll-words.component';

@Component({
  imports: [Scene, ScrollWords],
  template: `<section [appScene]="1">
    <h2 [appScrollWords]="'Words light up'" [from]="0.1" [to]="0.4"></h2>
  </section>`,
})
class Host {}

describe('ScrollWords', () => {
  let play: (progress: number) => void;

  async function render() {
    const clock = {
      register: () => () => {},
      onProgress: (_scene: number, listener: (progress: number) => void) => {
        play = listener;
        return () => {};
      },
    };
    TestBed.configureTestingModule({ providers: [{ provide: FilmClock, useValue: clock }] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const heading: HTMLElement = fixture.nativeElement.querySelector('h2');
    return { heading, words: Array.from(heading.querySelectorAll('span')) };
  }

  it('keeps the whole line readable and named', async () => {
    const { heading, words } = await render();

    expect(heading.getAttribute('aria-label')).toBe('Words light up');
    expect(heading.textContent?.replace(/\s+/g, ' ').trim()).toBe('Words light up');
    expect(words.map((word) => word.textContent)).toEqual(['Words', 'light', 'up']);
    expect(words.every((word) => word.hasAttribute('data-motion'))).toBe(true);
    expect(words.every((word) => word.style.opacity === '')).toBe(true);
  });

  it('lights the words in turn and plays back', async () => {
    const { words } = await render();

    play(0.2);
    expect(Number(words[0].style.opacity)).toBeGreaterThan(Number(words[2].style.opacity));

    play(1);
    expect(words.map((word) => Number(word.style.opacity))).toEqual([1, 1, 1]);
    expect(words[2].style.transform).toBe('translateY(0.000em) rotate(0.00deg)');

    play(0);
    expect(Number(words[2].style.opacity)).toBe(0);
    expect(words[2].style.transform).toBe('translateY(0.550em) rotate(5.00deg)');
  });
});
