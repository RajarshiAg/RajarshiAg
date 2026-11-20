import { vi } from 'vitest';
import { DestroyRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EpisodeFocus } from './episode-focus.service';
import { ScrollPort } from './scroll-port.service';

describe('EpisodeFocus', () => {
  const LINE = 146;

  // jsdom lays nothing out, so each card is given the viewport top it would
  // have, and a scroll moves every card up by the distance scrolled.
  let scrolled = 0;
  const cards = (...tops: number[]) =>
    tops.map((top) => {
      const el = document.createElement('div');
      el.getBoundingClientRect = () => ({ top: top - scrolled }) as DOMRect;
      return el;
    });

  const setReducedMotion = (reduce: boolean) => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({ matches: reduce && query.includes('reduce'), media: query })),
    );
  };

  let focus: EpisodeFocus;
  let port: ScrollPort;

  const scrollTo = (y: number) => {
    scrolled = y;
    port.y.set(y);
    TestBed.tick();
  };

  beforeEach(() => {
    scrolled = 0;
    setReducedMotion(false);
    document.documentElement.style.setProperty('--stage-top', `${LINE}px`);
    focus = TestBed.inject(EpisodeFocus);
    port = TestBed.inject(ScrollPort);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.documentElement.style.removeProperty('--stage-top');
  });

  const watch = (episodes: HTMLElement[]) => {
    focus.watch(episodes, TestBed.inject(DestroyRef));
    TestBed.tick();
  };

  it('reports nothing before anything is watched', () => {
    expect(focus.index()).toBeNull();
  });

  it('reports nothing while no episode has reached the pin line', () => {
    watch(cards(400, 900, 1400));
    expect(focus.index()).toBeNull();
  });

  it('reports the last episode whose top has reached the pin line', () => {
    watch(cards(400, 900, 1400));

    scrollTo(400 - LINE);
    expect(focus.index()).toBe(0);

    scrollTo(900 - LINE - 2);
    expect(focus.index()).toBe(0);

    scrollTo(900 - LINE);
    expect(focus.index()).toBe(1);
  });

  it('lands on the right episode after a fast jump across several', () => {
    watch(cards(400, 900, 1400, 1900, 2400));

    scrollTo(2000 - LINE);

    expect(focus.index()).toBe(3);
  });

  it('follows the reader back up', () => {
    watch(cards(400, 900, 1400));
    scrollTo(1400 - LINE);
    expect(focus.index()).toBe(2);

    scrollTo(1300 - LINE);
    expect(focus.index()).toBe(1);

    scrollTo(0);
    expect(focus.index()).toBeNull();
  });

  it('does nothing under reduced motion', () => {
    setReducedMotion(true);
    watch(cards(-100, 900));

    scrollTo(1000);

    expect(focus.index()).toBeNull();
  });
});
