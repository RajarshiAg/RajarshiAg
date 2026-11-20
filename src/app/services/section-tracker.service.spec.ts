import { DestroyRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SectionTracker } from './section-tracker.service';
import type { TrackedSection } from '../interfaces';

describe('SectionTracker', () => {
  // jsdom lays nothing out, so every region is given the viewport box it would
  // have. The reading line is the pin line, stubbed here at 146px.
  const region = (number: string, name: string, top: number, bottom: number): TrackedSection => {
    const el = document.createElement('div');
    el.getBoundingClientRect = () => ({ top, bottom }) as DOMRect;
    return { el, number, name };
  };

  const read = (sections: TrackedSection[]) => {
    const tracker = TestBed.inject(SectionTracker);
    tracker.watch(sections, TestBed.inject(DestroyRef));
    return tracker.current();
  };

  beforeEach(() => {
    document.documentElement.style.setProperty('--stage-top', '146px');
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      value: 10_000,
    });
  });

  afterEach(() => {
    document.documentElement.style.removeProperty('--stage-top');
    delete (document.documentElement as { scrollHeight?: number }).scrollHeight;
  });

  it('names the last section whose top has reached the reading line', () => {
    expect(
      read([
        region('00', 'Intro', -900, -100),
        region('00', 'How I work', -100, 200),
        region('02', 'The impact', 140, 1000),
      ]),
    ).toEqual({ number: '02', name: 'The impact' });
  });

  it('names the episode lying across the line, not whichever is open', () => {
    const reel = region('01', 'What I did', -2000, 2000);
    reel.parts = [
      region('01.01', 'Learning the domain', -2000, -400),
      region('01.02', 'Auctions CMS', -400, 100),
      region('01.03', 'Third', 100, 200),
      region('01.04', 'Fourth', 200, 900),
    ];

    expect(read([region('00', 'Intro', -3000, -2000), reel])).toEqual({
      number: '01.03',
      name: 'Third',
    });
  });

  it('names the episode that reached the line, not the one a pixel across it above', () => {
    // Next lands an episode on the line with sub-pixel error, which can leave
    // the collapsed episode above still crossing it by a fraction.
    const reel = region('01', 'What I did', -2000, 2000);
    reel.parts = [
      region('01.01', 'Learning the domain', 28, 146.4),
      region('01.02', 'Auctions CMS', 146.4, 900),
    ];

    expect(read([reel])).toEqual({ number: '01.02', name: 'Auctions CMS' });
  });

  it('falls back to the section between its parts', () => {
    const reel = region('01', 'What I did', 0, 2000);
    reel.parts = [region('01.01', 'Learning the domain', 400, 900)];

    expect(read([reel])).toEqual({ number: '01', name: 'What I did' });
  });

  it('reads at the pin line, not 35% down the viewport', () => {
    // 200px is above 35% of jsdom's 768px viewport (268.8px) but below the
    // 146px pin line, so this section has not been reached yet.
    expect(read([region('00', 'Intro', -500, 200), region('02', 'The impact', 200, 900)])).toEqual({
      number: '00',
      name: 'Intro',
    });
  });

  it('names the last section once the page bottoms out', () => {
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      value: 0,
    });

    expect(read([region('03', 'About', -500, 500), region('04', 'Contact', 500, 700)])).toEqual({
      number: '04',
      name: 'Contact',
    });
  });
});
