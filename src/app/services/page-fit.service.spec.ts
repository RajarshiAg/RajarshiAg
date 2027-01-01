import { TestBed } from '@angular/core/testing';

import { FilmClock } from './film-clock.service';
import { PageFit } from './page-fit.service';

describe('PageFit', () => {
  let resize: () => void;
  const disconnect = vi.fn();

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [FilmClock, PageFit] });
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe = vi.fn();
        disconnect = disconnect;
      },
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  const element = (height: number) => {
    const made = document.createElement('div');
    Object.defineProperty(made, 'offsetHeight', { configurable: true, get: () => height });
    return made;
  };

  const page = (...heights: number[]) => {
    const root = document.createElement('div');
    for (const height of heights) {
      const column = element(height);
      column.className = 'column';
      root.append(column);
    }
    return root;
  };

  const watch = (root: HTMLElement) => {
    const stop = TestBed.inject(PageFit).watch(element(800), root);
    return { stop, mode: TestBed.inject(FilmClock).mode };
  };

  it('keeps the film when every column fits', () => {
    expect(watch(page(200, 688)).mode()).toBe('film');
  });

  it('flows the page when one column is too tall, and stays there', () => {
    const { mode } = watch(page(200, 689));
    expect(mode()).toBe('flow');
    resize();
    expect(mode()).toBe('flow');
  });

  it('stops observing', () => {
    watch(page()).stop();
    expect(disconnect).toHaveBeenCalled();
  });
});
