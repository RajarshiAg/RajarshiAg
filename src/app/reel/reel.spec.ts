import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Reel } from './reel';
import { EPISODES } from '../content/reel';
import { EpisodeFocus } from '../motion/episode-focus';
import { ScrollPort } from '../motion/scroll-port';

describe('Reel', () => {
  let fixture: ComponentFixture<Reel>;
  let reel: Reel;
  let focus: EpisodeFocus;

  const host = () => fixture.nativeElement as HTMLElement;
  const heads = () => Array.from(host().querySelectorAll<HTMLButtonElement>('.ep-head'));
  const cards = () => Array.from(host().querySelectorAll<HTMLElement>('.ep'));
  const scrollable = () => Element.prototype as { scrollIntoView?: () => void };

  // jsdom has no matchMedia either, and `prefersReducedMotion` calls it from
  // `afterNextRender`. Left unstubbed it throws into the ErrorHandler, where a
  // green suite hides it.
  const setReducedMotion = (reduce: boolean) => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({ matches: reduce && query.includes('reduce'), media: query })),
    );
  };

  beforeEach(async () => {
    setReducedMotion(false);

    // jsdom implements no scroll APIs. Without this, `next()` throws on every
    // call — silently, because a throw inside a DOM event handler is reported
    // to the ErrorHandler rather than failing the test. It cannot be spied on,
    // because it does not exist to spy on; afterEach puts the prototype back.
    scrollable().scrollIntoView = vi.fn();

    await TestBed.configureTestingModule({ imports: [Reel] }).compileComponents();
    fixture = TestBed.createComponent(Reel);
    reel = fixture.componentInstance;
    focus = TestBed.inject(EpisodeFocus);
    fixture.detectChanges();
  });

  afterEach(() => {
    delete scrollable().scrollIntoView;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('opens exactly one episode, the first', () => {
    expect(cards().filter((c) => c.dataset['open'] === 'true')).toHaveLength(1);
    expect(heads()[0].getAttribute('aria-expanded')).toBe('true');
  });

  it('opening one closes the rest, and aria-expanded tracks it', () => {
    heads()[2].click();
    fixture.detectChanges();

    expect(reel.openIndex()).toBe(2);
    expect(heads()[0].getAttribute('aria-expanded')).toBe('false');
    expect(heads()[2].getAttribute('aria-expanded')).toBe('true');
    expect(cards().filter((c) => c.dataset['open'] === 'true')).toHaveLength(1);
  });

  it('every episode is in the served DOM whether open or not', () => {
    expect(cards()).toHaveLength(EPISODES.length);
    for (const card of cards()) {
      expect(card.querySelectorAll('app-metric-tile').length).toBeGreaterThan(0);
    }
  });

  it("skip reveals that episode's numbers and retires its own control", () => {
    const card = cards()[0];
    expect(card.dataset['skipped']).toBe('false');

    card.querySelector<HTMLButtonElement>('.skip')!.click();
    fixture.detectChanges();

    expect(card.dataset['skipped']).toBe('true');
    expect(cards()[1].dataset['skipped']).toBe('false');
  });

  it('next advances one episode', () => {
    cards()[0].querySelector<HTMLButtonElement>('.next button')!.click();
    fixture.detectChanges();
    expect(reel.openIndex()).toBe(1);
  });

  it('stops at the last episode, whose control is disabled', () => {
    const last = EPISODES.length - 1;
    reel.chooseEpisode(last);
    fixture.detectChanges();

    const button = cards()[last].querySelector<HTMLButtonElement>('.next button')!;
    expect(button.disabled).toBe(true);

    reel.next(last);
    expect(reel.openIndex()).toBe(last);
  });

  it('marks the open episode for the HUD', () => {
    expect(reel.mark()).toBe('01 / 07');
    reel.chooseEpisode(6);
    expect(reel.mark()).toBe('07 / 07');
  });

  describe('auto-open as an episode reaches the focus line (BRIEF.md §6)', () => {
    const reachFocusLine = (index: number | null) => {
      focus.index.set(index);
      fixture.detectChanges();
    };

    it('opens the episode the reader has scrolled to', () => {
      reachFocusLine(3);

      expect(reel.openIndex()).toBe(3);
      expect(heads()[3].getAttribute('aria-expanded')).toBe('true');
      expect(cards().filter((c) => c.dataset['open'] === 'true')).toHaveLength(1);
    });

    it('leaves the reel alone when nothing holds the focus line', () => {
      reachFocusLine(2);
      reachFocusLine(null);

      expect(reel.openIndex()).toBe(2);
    });

    it('does not undo a choice the reader made by hand', () => {
      heads()[5].click();
      fixture.detectChanges();

      reachFocusLine(1);

      expect(reel.openIndex()).toBe(5);
      expect(heads()[5].getAttribute('aria-expanded')).toBe('true');
    });

    it('resumes once the reader reaches the episode they chose', () => {
      heads()[5].click();
      fixture.detectChanges();

      reachFocusLine(1);
      expect(reel.openIndex()).toBe(5);

      // Reaching it is the reader catching up with their own choice, so scroll
      // is back in charge from here.
      reachFocusLine(5);
      reachFocusLine(1);

      expect(reel.openIndex()).toBe(1);
    });

    describe('holding the reader still when the episode that closes is above them', () => {
      /** jsdom lays nothing out, so every rect is stated outright. */
      const place = (card: HTMLElement, tops: number[], bottom: number) => {
        let call = 0;
        card.getBoundingClientRect = vi.fn(
          () => ({ top: tops[Math.min(call++, tops.length - 1)], bottom }) as DOMRect,
        );
      };

      it('corrects the page by however far the collapse moved it', () => {
        const by = vi.spyOn(TestBed.inject(ScrollPort), 'by');
        place(cards()[0], [-900], -400); // the open episode, entirely above
        place(cards()[3], [240, -60], 900); // rides up 300px as episode 0 collapses

        reachFocusLine(3);
        fixture.detectChanges();

        expect(by).toHaveBeenCalledWith(-300);
      });

      it('leaves the page alone when the reader can see the episode close', () => {
        const by = vi.spyOn(TestBed.inject(ScrollPort), 'by');
        place(cards()[0], [100], 500); // still on screen
        place(cards()[3], [240, -60], 900);

        reachFocusLine(3);
        fixture.detectChanges();

        expect(by).not.toHaveBeenCalled();
      });
    });

    it('does not let the scroll it starts itself fight the episode next opened', () => {
      reel.next(0);
      fixture.detectChanges();

      reachFocusLine(0);

      expect(reel.openIndex()).toBe(1);
    });

    it('advances through the port rather than scrolling the DOM itself', () => {
      // Lenis owns the scroll position while it runs, so a bare `scrollIntoView`
      // here desyncs it (handoff trap #5). That is invisible to a test which only
      // asserts `openIndex`, so assert the route. `scroll-port.spec.ts` owns what
      // the port then does with it.
      const to = vi.spyOn(TestBed.inject(ScrollPort), 'to').mockImplementation(() => {});

      reel.next(0);
      fixture.detectChanges();

      expect(to).toHaveBeenCalledWith(cards()[1]);
    });
  });

  describe('reduced motion', () => {
    it('opens every episode instead of leaving the reader with one', () => {
      // Auto-open is off for this reader. Without this they scroll the whole reel
      // past collapsed titles — less product, not less motion. Opening everything
      // is the state BRIEF.md §5 already ships to the reader without JavaScript.
      setReducedMotion(true);
      fixture = TestBed.createComponent(Reel);
      fixture.detectChanges();

      expect(cards().filter((c) => c.dataset['open'] === 'true')).toHaveLength(EPISODES.length);
      expect(heads().every((h) => h.getAttribute('aria-expanded') === 'true')).toBe(true);
    });

    it('lets a head close its own episode, and only that one', () => {
      // Otherwise every head reports `aria-expanded="true"` and no press can
      // change it — an accurate state on an inert control (`/impeccable audit`).
      setReducedMotion(true);
      fixture = TestBed.createComponent(Reel);
      fixture.detectChanges();

      heads()[2].click();
      fixture.detectChanges();

      expect(cards()[2].dataset['open']).toBe('false');
      expect(heads()[2].getAttribute('aria-expanded')).toBe('false');
      expect(cards().filter((c) => c.dataset['open'] === 'true')).toHaveLength(EPISODES.length - 1);

      heads()[2].click();
      fixture.detectChanges();

      expect(cards()[2].dataset['open']).toBe('true');
    });

    it('leaves the episode next scrolls to open, never collapsed', () => {
      // `next` scrolls the reader to its target, so it may only ever reveal it.
      // Routed through the head-press toggle it closed the very episode the
      // reader was being sent to (`/code-review`, Standards).
      setReducedMotion(true);
      fixture = TestBed.createComponent(Reel);
      fixture.detectChanges();

      cards()[1].querySelector<HTMLButtonElement>('.next button')!.click();
      fixture.detectChanges();

      expect(cards()[2].dataset['open']).toBe('true');
      expect(heads()[2].getAttribute('aria-expanded')).toBe('true');

      // And it re-opens a target the reader had closed by hand.
      heads()[2].click();
      fixture.detectChanges();
      expect(cards()[2].dataset['open']).toBe('false');

      cards()[1].querySelector<HTMLButtonElement>('.next button')!.click();
      fixture.detectChanges();
      expect(cards()[2].dataset['open']).toBe('true');
    });
  });
});
