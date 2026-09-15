import { vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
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

  it('glides through Lenis when it owns the scroll position', () => {
    const scrollTo = vi.fn();
    (port as unknown as { lenis: unknown }).lenis = { scrollTo };

    port.to(element);

    expect(scrollTo).toHaveBeenCalledWith(element);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
