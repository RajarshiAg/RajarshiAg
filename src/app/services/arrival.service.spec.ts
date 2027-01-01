import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { FULL_STORY_PAGE } from '../content/full-story-page.content';
import { Arrival } from './arrival.service';

describe('Arrival', () => {
  const top = { scene: 0, at: 0 };

  const arriving = (trigger: string, fragment: string | null = null, navigated = true) => {
    const currentNavigation = signal({ trigger, extractedUrl: { fragment } });
    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: { navigated, currentNavigation } }],
    });
    return TestBed.inject(Arrival);
  };

  it('leaves a first visit to the browser', () => {
    expect(arriving('imperative', null, false).place(FULL_STORY_PAGE)).toBeNull();
  });

  it('starts a link at its chapter, or at the top', () => {
    expect(arriving('imperative', 'scene-5').place(FULL_STORY_PAGE)).toMatchObject({ scene: 5 });
    TestBed.resetTestingModule();
    expect(arriving('imperative').place(FULL_STORY_PAGE)).toEqual(top);
  });

  it('returns to where the page was left on Back', () => {
    const arrival = arriving('popstate');
    expect(arrival.place(FULL_STORY_PAGE)).toEqual(top);
    arrival.leave(FULL_STORY_PAGE, { scene: 9, at: 0.4 });
    expect(arrival.place(FULL_STORY_PAGE)).toEqual({ scene: 9, at: 0.4 });
  });
});
