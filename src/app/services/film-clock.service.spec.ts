import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { FilmClock } from './film-clock.service';

const STAGE = 1000;
const SPANS = [1.2, 1.5, 0.9];
const TOPS = [0, 1200, 2700];
const END = 3600;

describe('FilmClock', () => {
  let clock: FilmClock;
  let frames: Map<number, FrameRequestCallback>;
  let nextFrame: number;
  let now: number;
  let calm: boolean;
  let motionListeners: Set<() => void>;
  let resize: () => void;
  let observing: boolean;
  let stops: (() => void)[];

  const scrollToY = (y: number) => vi.stubGlobal('scrollY', y);
  const scrollSpy = vi.fn(({ top }: ScrollToOptions) => scrollToY(top ?? 0));

  /** Runs the queued frames, `ms` later. */
  const frame = (ms = 16) => {
    now += ms;
    const queued = [...frames.values()];
    frames.clear();
    queued.forEach((callback) => callback(now));
  };
  /** Long enough for the soft following to arrive. */
  const settle = () => {
    for (let i = 0; i < 100; i++) frame(50);
  };
  const at = (y: number) => {
    scrollToY(y);
    settle();
  };

  const scene = (top: number, height: () => number) => {
    const element = document.createElement('section');
    element.getBoundingClientRect = () => ({ top: top - scrollY, height: height() }) as DOMRect;
    return element;
  };
  const filmScene = (index: number) =>
    scene(TOPS[index], () => (SPANS[index] + 1) * (clock.mode() === 'film' ? STAGE : 500));
  const registerAll = () => SPANS.map((_, i) => clock.register(i, filmScene(i)));
  const probe = () => {
    const element = document.createElement('div');
    Object.defineProperty(element, 'offsetHeight', { get: () => STAGE });
    return element;
  };
  const start = () => {
    const stop = clock.start(probe());
    stops.push(stop);
    return stop;
  };
  const setCalm = (value: boolean) => {
    calm = value;
    motionListeners.forEach((listener) => listener());
  };
  const progresses = () => SPANS.map((_, i) => clock.progress(i));

  beforeEach(() => {
    frames = new Map();
    nextFrame = 0;
    now = 1000;
    calm = false;
    motionListeners = new Set();
    observing = false;
    stops = [];
    scrollSpy.mockClear();
    scrollToY(0);
    vi.stubGlobal('scrollTo', scrollSpy);
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.set(++nextFrame, callback);
      return nextFrame;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
    vi.stubGlobal('matchMedia', () => ({
      get matches() {
        return calm;
      },
      addEventListener: (_: string, listener: () => void) => motionListeners.add(listener),
      removeEventListener: (_: string, listener: () => void) => motionListeners.delete(listener),
    }));
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe(): void {
          observing = true;
        }
        disconnect(): void {
          observing = false;
        }
      },
    );
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    TestBed.configureTestingModule({ providers: [FilmClock] });
    clock = TestBed.inject(FilmClock);
    TestBed.tick();
  });

  afterEach(() => {
    stops.forEach((stop) => stop());
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('plays each scene in turn on the way down and backwards on the way up', () => {
    registerAll();
    start();
    const path: [number, number[], number][] = [
      [0, [0, 0, 0], 0],
      [600, [0.5, 0, 0], 0],
      [1200, [1, 0, 0], 1],
      [1950, [1, 0.5, 0], 1],
      [3150, [1, 1, 0.5], 2],
      [END, [1, 1, 1], 2],
    ];

    for (const [y, expected, chapter] of [...path, ...[...path].reverse()]) {
      at(y);
      expect(progresses()).toEqual(expected);
      expect(clock.chapter()).toBe(chapter);
      expect(clock.total).toBeCloseTo(y / END);
    }
    expect(clock.span(1)).toBe(1.5);
  });

  it('closes on the scroll position by 1 - exp(-9dt) a frame', () => {
    registerAll();
    start();
    frame();
    scrollToY(600);
    frame(20);

    expect(clock.progress(0)).toBeCloseTo((600 * (1 - Math.exp(-0.02 * 9))) / 1200);
  });

  it('signs velocity by direction and lets it die away', () => {
    registerAll();
    start();
    frame();
    scrollToY(2000);
    frame();
    expect(clock.velocity).toBeGreaterThan(0);

    settle();
    expect(clock.velocity).toBeCloseTo(0);

    scrollToY(0);
    frame();
    expect(clock.velocity).toBeLessThan(0);
  });

  it('keeps total within 0..1 and treats overscroll as the top', () => {
    registerAll();
    start();
    at(END + 800);
    expect(clock.total).toBe(1);

    at(0);
    scrollToY(-120);
    frame();
    frame();

    expect(clock.total).toBe(0);
    expect(progresses()).toEqual([0, 0, 0]);
    expect(clock.velocity).toBeCloseTo(0);
  });

  it('tells listeners on subscribing, then only on change', () => {
    const early = vi.fn();
    clock.onProgress(0, early);
    registerAll();
    start();
    expect(early.mock.calls).toEqual([[0]]);

    at(600);
    const calls = early.mock.calls.length;
    settle();
    expect(early).toHaveBeenCalledTimes(calls);
    expect(early).toHaveBeenLastCalledWith(0.5);

    const late = vi.fn();
    const leave = clock.onProgress(0, late);
    expect(late.mock.calls).toEqual([[0.5]]);
    leave();
    at(1200);
    expect(late).toHaveBeenCalledTimes(1);
  });

  it('calls frame listeners after progress is up to date', () => {
    registerAll();
    start();
    scrollToY(600);
    const seen: number[] = [];
    const leave = clock.onFrame(() => seen.push(clock.progress(0)));
    frame();
    leave();
    frame();

    expect(seen).toEqual([0.5]);
  });

  it('measures scenes registered after it started, though no size changes', () => {
    start();
    frame();
    registerAll();
    at(1950);

    expect(progresses()).toEqual([1, 0.5, 0]);
  });

  it('measures again when the observer reports a new size', () => {
    let height = 2200;
    clock.register(
      0,
      scene(0, () => height),
    );
    start();
    height = 3400;
    resize();

    expect(clock.span(0)).toBeCloseTo(2.4);
  });

  it('measures again when the mode changes, though no size changes', () => {
    registerAll();
    start();
    frame();

    clock.mode.set('flow');
    TestBed.tick();
    frame();

    // In flow a scene is its own height, with no overlap taken off.
    expect(SPANS.map((_, i) => clock.span(i))).toEqual([1.1, 1.25, 0.95]);
  });

  describe('reduced motion', () => {
    beforeEach(() => {
      calm = true;
      registerAll();
      start();
    });

    it('holds one pose in the scene in front, and keeps the last one', () => {
      const poses: [number, number[]][] = [
        [0, [0, 0, 0]],
        [1199, [0, 0, 0]],
        [1200, [1, 0.6, 0]],
        [2700, [1, 0, 0.6]],
        [END + 500, [1, 0, 0.6]],
      ];
      for (const [y, expected] of poses) {
        scrollToY(y);
        frame();
        expect(progresses()).toEqual(expected);
      }
    });

    it('jumps at once', () => {
      clock.jumpTo(1, 0.5);

      expect(scrollSpy.mock.calls).toEqual([[{ top: 1950, behavior: 'instant' }]]);
      expect(clock.gliding).toBe(false);
    });

    it('follows the preference as it changes', () => {
      setCalm(false);
      expect(clock.calm()).toBe(false);
    });
  });

  describe('jumpTo', () => {
    beforeEach(() => {
      registerAll();
      start();
      frame();
    });

    it('glides to a point inside a scene', () => {
      clock.jumpTo(1, 0.8);
      expect(clock.gliding).toBe(true);
      settle();

      expect(clock.gliding).toBe(false);
      expect(scrollY).toBe(2400);
      expect(clock.chapter()).toBe(1);
      expect(clock.progress(1)).toBeCloseTo(0.8);
    });

    it('goes to the very top for the first scene, and ignores unknown ones', () => {
      at(2000);
      clock.jumpTo(9, 0.5);
      expect(clock.gliding).toBe(false);

      clock.jumpTo(0, 0.8);
      settle();
      expect(scrollY).toBe(0);
    });

    it('goes to the start of a scene in flow', () => {
      clock.mode.set('flow');
      TestBed.tick();
      frame();
      clock.jumpTo(2, 0.8);
      settle();

      expect(scrollY).toBe(2700);
    });

    it.each(['wheel', 'touchstart'])('stops when the reader takes over by %s', (type) => {
      clock.jumpTo(2, 0.5);
      frame();
      dispatchEvent(new Event(type));
      const reached = scrollY;
      settle();

      expect(clock.gliding).toBe(false);
      expect(scrollY).toBe(reached);
    });
  });

  it('leaves nothing running once stopped', () => {
    registerAll();
    const stop = start();
    clock.jumpTo(2, 0.5);
    stop();

    expect(frames.size).toBe(0);
    expect(observing).toBe(false);
    expect(motionListeners.size).toBe(0);
    expect(clock.gliding).toBe(false);
  });
});
