import { vi } from 'vitest';
import { DestroyRef, Injector, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EpisodeFocus } from './episode-focus';

describe('EpisodeFocus', () => {
  let focus: EpisodeFocus;
  let destroyRef: DestroyRef;
  let observe: ReturnType<typeof vi.fn>;
  let disconnect: ReturnType<typeof vi.fn>;
  let constructed: number;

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
        constructor() {
          constructed += 1;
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

  it('builds no observer at all under reduced motion', () => {
    setReducedMotion(true);

    focus.watch([document.createElement('div')], destroyRef);

    expect(constructed).toBe(0);
    expect(observe).not.toHaveBeenCalled();
    expect(focus.index()).toBeNull();
  });
});
