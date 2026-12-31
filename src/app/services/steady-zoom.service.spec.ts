import { TestBed } from '@angular/core/testing';

import { SteadyZoom } from './steady-zoom.service';

describe('SteadyZoom', () => {
  const USUAL = 'width=device-width, initial-scale=1';
  let meta: HTMLMetaElement;
  let zoom: EventTarget & { scale: number };

  beforeEach(() => {
    vi.useFakeTimers();
    zoom = Object.assign(new EventTarget(), { scale: 1 });
    vi.stubGlobal('visualViewport', zoom);
    meta = document.createElement('meta');
    meta.name = 'viewport';
    meta.content = USUAL;
    document.head.prepend(meta);
  });

  afterEach(() => {
    meta.remove();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  const zoomTo = (scale: number) => {
    zoom.scale = scale;
    zoom.dispatchEvent(new Event('resize'));
    vi.advanceTimersByTime(260);
  };

  it('resets a slight zoom, then allows zooming again', () => {
    TestBed.inject(SteadyZoom).watch();
    zoomTo(1.08);
    expect(meta.content).toContain('maximum-scale');
    vi.advanceTimersByTime(300);
    expect(meta.content).toBe(USUAL);
  });

  it('leaves a deliberate zoom alone', () => {
    TestBed.inject(SteadyZoom).watch();
    zoomTo(1.6);
    expect(meta.content).toBe(USUAL);
  });
});
