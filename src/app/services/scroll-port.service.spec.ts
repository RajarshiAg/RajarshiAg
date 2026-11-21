import { vi } from 'vitest';
import { DestroyRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type Lenis from 'lenis';
import { ScrollPort } from './scroll-port.service';

describe('ScrollPort.to', () => {
  let port: ScrollPort;
  let element: HTMLElement;
  let scrollIntoView: ReturnType<typeof makeSpy>;

  const makeSpy = () => vi.fn((_options?: ScrollIntoViewOptions) => {});

  // jsdom implements no scroll APIs, so `scrollIntoView` has to be assigned
  // rather than spied on (handoff trap #3).
  const scrollable = () =>
    Element.prototype as { scrollIntoView?: (options?: ScrollIntoViewOptions) => void };

  beforeEach(() => {
    scrollIntoView = makeSpy();
    scrollable().scrollIntoView = scrollIntoView;
    port = TestBed.inject(ScrollPort);
    element = document.createElement('div');
  });

  afterEach(() => {
    delete scrollable().scrollIntoView;
  });

  it('jumps instantly when Lenis is not running', () => {
    // No Lenis means reduced motion — `initSmoothScroll` never constructs it
    // then. Passing `behavior: 'smooth'` would animate straight through the
    // global `scroll-behavior: auto !important` reset, so it must not appear.
    port.to(element);

    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.calls[0][0]?.behavior).toBeUndefined();
  });

  it('glides through Lenis from where the page is drawn, stopping at the margin', () => {
    const scrollTo = vi.fn();
    (port as unknown as { lenis: unknown }).lenis = { scrollTo };
    vi.stubGlobal('scrollY', 1800);
    element.style.scrollMarginTop = '146px';
    element.getBoundingClientRect = () => ({ top: 400 }) as DOMRect;

    port.to(element);

    // Lenis is first put back in step with the page — the browser may have
    // scrolled it, say to show a focused element — then glides from there.
    expect(scrollTo).toHaveBeenNthCalledWith(1, 1800, { immediate: true });
    expect(scrollTo).toHaveBeenNthCalledWith(2, 1800 + 400 - 146);
    expect(scrollIntoView).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});

describe('ScrollPort.adopt', () => {
  const fakeLenis = (scroll: number, limit: number) => {
    const handlers: Array<() => void> = [];
    return {
      lenis: {
        scroll,
        limit,
        on: (_e: string, cb: () => void) => handlers.push(cb),
        off: () => {},
      } as unknown as Lenis,
    };
  };

  it("publishes Lenis's own offset as y and progress", () => {
    const port = TestBed.inject(ScrollPort);
    const { lenis } = fakeLenis(250, 1000);

    port.adopt(lenis, TestBed.inject(DestroyRef));

    expect(port.y()).toBe(250);
    expect(port.progress()).toBe(0.25);
  });

  it('reports 0 progress on an unscrollable page, where lenis.progress reports 1', () => {
    const port = TestBed.inject(ScrollPort);
    const { lenis } = fakeLenis(0, 0);

    port.adopt(lenis, TestBed.inject(DestroyRef));

    expect(port.progress()).toBe(0);
  });
});
