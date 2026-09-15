import { vi } from 'vitest';
import { DestroyRef, Injector, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EpisodeFocus } from './episode-focus.service';

describe('EpisodeFocus', () => {
  let focus: EpisodeFocus;
  let destroyRef: DestroyRef;
  let observe: ReturnType<typeof vi.fn>;
  let disconnect: ReturnType<typeof vi.fn>;
  let constructed: number;
  let options: IntersectionObserverInit | undefined;
  let fire: (entries: Pick<IntersectionObserverEntry, 'target' | 'isIntersecting'>[]) => void;

  const setReducedMotion = (reduce: boolean) => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({ matches: reduce && query.includes('reduce'), media: query })),
    );
  };

  beforeEach(() => {
    constructed = 0;
    observe = vi.fn();
    disconnect = vi.fn();
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: IntersectionObserverCallback, init?: IntersectionObserverInit) {
          constructed += 1;
          options = init;
          fire = (entries) => callback(entries as IntersectionObserverEntry[], this as never);
        }
        observe = observe;
        disconnect = disconnect;
        unobserve = vi.fn();
        takeRecords = vi.fn();
      },
    );

    focus = TestBed.inject(EpisodeFocus);
    destroyRef = runInInjectionContext(TestBed.inject(Injector), () => TestBed.inject(DestroyRef));
  });

  afterEach(() => vi.unstubAllGlobals());

  it('reports nothing before anything is watched', () => {
    expect(focus.index()).toBeNull();
  });

  it('watches every episode it is given', () => {
    setReducedMotion(false);

    focus.watch([document.createElement('div'), document.createElement('div')], destroyRef);

    expect(constructed).toBe(1);
    expect(observe).toHaveBeenCalledTimes(2);
  });

  it('reports the episode that crossed the line, by its place in the reel', () => {
    setReducedMotion(false);
    const episodes = [0, 1, 2].map(() => document.createElement('div'));

    focus.watch(episodes, destroyRef);
    fire([{ target: episodes[2], isIntersecting: true }]);

    expect(focus.index()).toBe(2);
  });

  it('reports nothing for an element leaving the line, or one it never watched', () => {
    setReducedMotion(false);
    const episodes = [document.createElement('div')];

    focus.watch(episodes, destroyRef);
    fire([{ target: episodes[0], isIntersecting: false }]);
    expect(focus.index()).toBeNull();

    fire([{ target: document.createElement('div'), isIntersecting: true }]);
    expect(focus.index()).toBeNull();
  });

  it('watches a band at the focus line, not the whole viewport', () => {
    setReducedMotion(false);

    focus.watch([document.createElement('div')], destroyRef);

    // 35% down, and a band one percent tall: without the bottom inset the
    // observer fires for anything below the line, which is most of the reel.
    expect(options?.rootMargin).toBe('-35% 0px -64% 0px');
  });

  it('builds no observer at all under reduced motion', () => {
    setReducedMotion(true);

    focus.watch([document.createElement('div')], destroyRef);

    expect(constructed).toBe(0);
    expect(observe).not.toHaveBeenCalled();
    expect(focus.index()).toBeNull();
  });
});
