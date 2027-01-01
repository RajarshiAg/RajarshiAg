import { TestBed } from '@angular/core/testing';

import { FULL_STORY_PAGE } from '../../content/full-story-page.content';
import { FilmClock } from '../../services/film-clock.service';
import { STORY_PAGE } from '../../services/story-page.token';
import { ChapterFooter } from './chapter-footer.component';

describe('ChapterFooter', () => {
  it('names the chapter, follows the page and stays out of the accessibility tree', async () => {
    TestBed.configureTestingModule({
      providers: [FilmClock, { provide: STORY_PAGE, useValue: FULL_STORY_PAGE }],
    });
    const clock = TestBed.inject(FilmClock);
    let frame: (now: number) => void = () => undefined;
    const stop = vi.fn();
    vi.spyOn(clock, 'onFrame').mockImplementation((listener) => {
      frame = listener;
      return stop;
    });

    const fixture = TestBed.createComponent(ChapterFooter);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    expect(host.getAttribute('aria-hidden')).toBe('true');
    expect(host.textContent?.trim()).toBe(FULL_STORY_PAGE.pictures[0].name);

    clock.chapter.set(5);
    clock.total = 0.25;
    frame(16);
    await fixture.whenStable();

    expect(host.textContent?.trim()).toBe(FULL_STORY_PAGE.pictures[5].name);
    expect(host.querySelector<HTMLElement>('.line')?.style.transform).toBe('scaleX(0.25)');

    fixture.destroy();
    expect(stop).toHaveBeenCalled();
  });
});
