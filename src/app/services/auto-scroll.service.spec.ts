import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AutoScroll } from './auto-scroll.service';
import { FilmClock } from './film-clock.service';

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
    TestBed.configureTestingModule({ providers: [{ provide: FilmClock, useValue: clock }] });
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

  it.each(['wheel', 'pointerdown', 'keydown'])('gives way to a %s at once', (type) => {
    document.body.dispatchEvent(new Event(type, { bubbles: true }));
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
