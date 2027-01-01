import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { provideRouter } from '@angular/router';

import { CHAPTERS } from '../../content/chapters.content';
import { FULL_STORY_PAGE } from '../../content/full-story-page.content';
import { PROFILE } from '../../content/profile.generated.content';
import { AutoScroll } from '../../services/auto-scroll.service';
import { FilmClock } from '../../services/film-clock.service';
import { STORY_PAGE } from '../../services/story-page.token';
import { JourneyNav } from './journey-nav.component';

describe('JourneyNav', () => {
  let fixture: ComponentFixture<JourneyNav>;
  let el: HTMLElement;
  let frame: () => void;
  let wide: boolean;
  let widen: () => void;
  const clock = {
    chapter: signal(0),
    velocity: 0,
    gliding: false,
    onFrame: (listener: () => void) => {
      frame = listener;
      return () => {};
    },
    jumpTo: vi.fn(),
  };

  const one = <T extends HTMLElement = HTMLElement>(selector: string) =>
    el.querySelector<T>(selector)!;
  const all = (selector: string) => [...el.querySelectorAll<HTMLAnchorElement>(selector)];
  const click = (target: HTMLElement, init?: MouseEventInit) => {
    const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event;
  };
  const press = (key: string, init?: KeyboardEventInit) =>
    document.dispatchEvent(new KeyboardEvent('keydown', { key, ...init }));
  const scroll = (velocity: number, y = 500) => {
    clock.velocity = velocity;
    vi.stubGlobal('scrollY', y);
    frame();
    return one('.bar').dataset['away'] === 'true';
  };

  beforeEach(async () => {
    wide = true;
    clock.chapter.set(0);
    clock.gliding = false;
    clock.jumpTo.mockClear();
    vi.stubGlobal('matchMedia', () => ({
      get matches() {
        return wide;
      },
      addEventListener: (_: string, listener: () => void) => (widen = listener),
      removeEventListener: () => {},
    }));
    TestBed.configureTestingModule({
      providers: [
        AutoScroll,
        provideRouter([]),
        { provide: FilmClock, useValue: clock },
        { provide: STORY_PAGE, useValue: FULL_STORY_PAGE },
      ],
    });
    fixture = TestBed.createComponent(JourneyNav);
    el = fixture.nativeElement;
    document.body.append(el);
    await fixture.whenStable();
  });

  afterEach(() => {
    el.remove();
    vi.unstubAllGlobals();
  });

  it('links the name to the top and every chapter to its scene', () => {
    expect(one('.name').textContent?.trim()).toBe(PROFILE.identity.name);
    expect(one('.name').getAttribute('href')).toBe('/full-story#scene-0');
    expect(all('.link').map((a) => a.getAttribute('href'))).toEqual([
      ...CHAPTERS.map((c) => `/full-story#scene-${c.scene}`),
      '/',
    ]);
  });

  it('jumps through the clock, leaving modified clicks to the browser', () => {
    expect(click(all('.link')[1]).defaultPrevented).toBe(true);
    expect(clock.jumpTo).toHaveBeenCalledWith(CHAPTERS[1].scene, CHAPTERS[1].at);

    clock.jumpTo.mockClear();
    expect(click(all('.link')[1], { ctrlKey: true }).defaultPrevented).toBe(false);
    expect(click(one('.name'), { metaKey: true }).defaultPrevented).toBe(false);
    expect(clock.jumpTo).not.toHaveBeenCalled();
  });

  it('marks the current chapter', async () => {
    expect(all('[aria-current]')).toEqual([]);
    clock.chapter.set(7);
    await fixture.whenStable();
    expect(all('[aria-current]').map((a) => a.textContent?.trim())).toEqual(['What I did']);
  });

  it('hides on a fast scroll down and returns on the way up or near the top', () => {
    expect(scroll(0.5)).toBe(false);
    expect(scroll(1.5)).toBe(true);
    expect(scroll(-0.5)).toBe(false);
    scroll(1.5);
    expect(scroll(1.5, 10)).toBe(false);
    wide = false;
    expect(scroll(0.5)).toBe(true);
  });

  it('comes back when focus reaches it', () => {
    scroll(1.5);
    all('.link')[0].focus();
    expect(one('.bar').dataset['away']).toBe('false');
  });

  it('stays while a jump is travelling', () => {
    click(all('.link')[4]);
    clock.gliding = true;
    expect(scroll(5)).toBe(false);
    clock.gliding = false;
    expect(scroll(2)).toBe(false);
    expect(scroll(0)).toBe(false);
    expect(scroll(2)).toBe(true);
  });

  describe('phone menu', () => {
    beforeEach(async () => {
      wide = false;
      clock.chapter.set(14);
      click(one('.menu'));
      await fixture.whenStable();
    });

    const closed = async () => {
      await fixture.whenStable();
      expect(el.querySelector('.panel')).toBeNull();
      expect(document.documentElement.style.overflow).toBe('');
    };

    it('takes focus to the current chapter and holds the page', () => {
      expect(document.activeElement?.textContent?.trim()).toBe('The impact');
      expect(document.documentElement.style.overflow).toBe('hidden');
      expect(one('.menu').getAttribute('aria-expanded')).toBe('true');
    });

    it('keeps Tab inside', () => {
      one('.menu').focus();
      press('Tab');
      expect(document.activeElement).toBe(all('.big')[0]);
      press('Tab', { shiftKey: true });
      expect(document.activeElement).toBe(one('.menu'));
    });

    it('closes on Escape and hands focus back to its button', async () => {
      press('Escape');
      await closed();
      expect(document.activeElement).toBe(one('.menu'));
    });

    it('closes from its button and from a chosen chapter', async () => {
      click(one('.menu'));
      await closed();

      click(one('.menu'));
      await fixture.whenStable();
      click(all('.big')[0]);
      await closed();
      expect(clock.jumpTo).toHaveBeenCalledWith(CHAPTERS[0].scene, CHAPTERS[0].at);
    });

    it('closes when the window grows wide', async () => {
      wide = true;
      widen();
      await closed();
      expect(document.activeElement).toBe(one('.name'));
    });
  });
});
