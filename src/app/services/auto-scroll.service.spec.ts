import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AutoScroll } from './auto-scroll.service';
import { FULL_STORY_PAGE } from '../content/full-story-page.content';
import { FilmClock } from './film-clock.service';
import { STORY_PAGE } from './story-page.token';

describe('AutoScroll', () => {
  let frame: (now: number) => void;
  let auto: AutoScroll;
  const stopFrames = vi.fn();
  const button = document.createElement('div');
  const clock = {
    chapter: signal(1),
    progress: () => 0.5,
    span: () => 2,
    stageHeight: 1000,
    onFrame: (listener: (now: number) => void) => {
      frame = listener;
      return stopFrames;
    },
  };

  beforeEach(() => {
    vi.stubGlobal('scrollY', 100);
    vi.stubGlobal('innerHeight', 1000);
    vi.stubGlobal('scrollTo', ({ top }: ScrollToOptions) => vi.stubGlobal('scrollY', top));
    vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(9000);
    document.body.append(button);
    TestBed.configureTestingModule({
      providers: [
        AutoScroll,
        { provide: FilmClock, useValue: clock },
        { provide: STORY_PAGE, useValue: FULL_STORY_PAGE },
      ],
    });
    auto = TestBed.inject(AutoScroll);
    auto.play(button);
  });

  afterEach(() => {
    auto.pause();
    button.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  const run = (frames: number) => {
    for (let i = 1; i <= frames; i++) frame(i * 16);
  };

  it('moves the page down on its own', () => {
    run(60);
    expect(auto.playing()).toBe(true);
    expect(scrollY).toBeGreaterThan(110);
  });

  it('leaves the scene it starts in without lingering', () => {
    run(120);
    expect(scrollY).toBeGreaterThan(700);
  });

  it('carries on when the browser reports the scroll position late', () => {
    const put: number[] = [100, 100];
    vi.stubGlobal('scrollTo', ({ top = 0 }: ScrollToOptions) => {
      put.push(top);
      vi.stubGlobal('scrollY', put.at(-3));
    });
    run(120);
    expect(auto.playing()).toBe(true);
    expect(scrollY).toBeGreaterThan(700);
  });

  it('is not stopped by a key that scrolls nothing', () => {
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Meta', bubbles: true }));
    expect(auto.playing()).toBe(true);
  });

  it.each([
    new Event('wheel', { bubbles: true }),
    new Event('pointerdown', { bubbles: true }),
    new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
  ])('gives way to the reader at once', (input) => {
    document.body.dispatchEvent(input);
    expect(auto.playing()).toBe(false);
    expect(stopFrames).toHaveBeenCalled();
  });

  it('gives way when something else moves the page', () => {
    run(5);
    vi.stubGlobal('scrollY', 700);
    frame(200);
    expect(auto.playing()).toBe(false);
    expect(scrollY).toBe(700);
  });

  it('stops with the page it plays', () => {
    TestBed.resetTestingModule();
    expect(auto.playing()).toBe(false);
    expect(stopFrames).toHaveBeenCalled();
  });

  it('leaves its own button to the button', () => {
    button.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(auto.playing()).toBe(true);
  });

  it('stops at the end', () => {
    vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(1101);
    run(60);
    expect(auto.playing()).toBe(false);
    expect(scrollY).toBe(101);
  });
});
