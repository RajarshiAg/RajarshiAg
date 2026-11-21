import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Reel } from './reel.component';
import { EPISODES } from '../../content/reel.content';
import { ScrollPort } from '../../services/scroll-port.service';

describe('Reel', () => {
  let fixture: ComponentFixture<Reel>;
  let reel: Reel;

  const host = () => fixture.nativeElement as HTMLElement;
  const heads = () => Array.from(host().querySelectorAll<HTMLButtonElement>('.ep-head'));
  const cards = () => Array.from(host().querySelectorAll<HTMLElement>('.ep'));
  const segments = () => Array.from(host().querySelectorAll<HTMLElement>('.segment'));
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
    // to the ErrorHandler rather than failing the test.
    scrollable().scrollIntoView = vi.fn();

    await TestBed.configureTestingModule({ imports: [Reel] }).compileComponents();
    fixture = TestBed.createComponent(Reel);
    reel = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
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

  it('every episode is in the served DOM whether open or not', () => {
    expect(cards()).toHaveLength(EPISODES.length);
    for (const card of cards()) {
      expect(card.querySelectorAll('app-metric-tile').length).toBeGreaterThan(0);
    }
  });

  it('an open episode renders its numbers directly', () => {
    const card = cards()[0];
    expect(card.querySelector('.numbers')).not.toBeNull();
    expect(card.querySelector('.skip')).toBeNull();
  });

  it('disables Next on the last episode', () => {
    const last = EPISODES.length - 1;
    const button = cards()[last].querySelector<HTMLButtonElement>('.next button')!;
    expect(button.disabled).toBe(true);
  });

  it('marks the open episode for the HUD', () => {
    expect(reel.mark()).toBe('01 / 07');
    reel.openIndex.set(6);
    expect(reel.mark()).toBe('07 / 07');
  });

  describe('on the stage (BRIEF.md §6)', () => {
    const show = (index: number) => {
      reel.openIndex.set(index);
      fixture.detectChanges();
    };

    it('runs as a stage once the browser takes over', () => {
      expect(reel.staged()).toBe(true);
      expect(host().classList).toContain('staged');
    });

    it('opens one episode, waits the next at the bottom, and keeps the rest out of sight', () => {
      show(3);

      expect(cards().map((c) => c.dataset['stage'])).toEqual([
        'past',
        'past',
        'past',
        'open',
        'next',
        'future',
        'future',
      ]);
      expect(heads()[3].getAttribute('aria-expanded')).toBe('true');
      expect(heads()[4].getAttribute('aria-expanded')).toBe('false');
    });

    it('takes the reader to an episode by its head, through the port', () => {
      // Lenis owns the scroll position while it runs, so the reel never
      // scrolls the DOM itself.
      const to = vi.spyOn(TestBed.inject(ScrollPort), 'to').mockImplementation(() => {});

      heads()[1].click();

      expect(to).toHaveBeenCalledWith(segments()[1]);
    });

    it('takes the reader to the next episode with Next', () => {
      const to = vi.spyOn(TestBed.inject(ScrollPort), 'to').mockImplementation(() => {});

      cards()[0].querySelector<HTMLButtonElement>('.next button')!.click();

      expect(to).toHaveBeenCalledWith(segments()[1]);
    });

    it('brings a head that takes keyboard focus onto the stage', () => {
      const to = vi.spyOn(TestBed.inject(ScrollPort), 'to').mockImplementation(() => {});

      heads()[0].dispatchEvent(new FocusEvent('focus'));
      expect(to).not.toHaveBeenCalled();

      heads()[5].dispatchEvent(new FocusEvent('focus'));
      expect(to).toHaveBeenCalledWith(segments()[5]);
    });
  });

  describe('following the scroll', () => {
    // jsdom lays nothing out and has no ResizeObserver, so every measurement
    // is stated outright: a 600px stage, 500px episodes with 100px heads.
    beforeEach(async () => {
      const observed: (() => void)[] = [];
      vi.stubGlobal(
        'ResizeObserver',
        class {
          constructor(private readonly callback: () => void) {
            observed.push(() => this.callback());
          }
          observe = vi.fn();
          disconnect = vi.fn();
        },
      );
      document.documentElement.style.setProperty('--stage-top', '146px');
      document.documentElement.style.setProperty('--ep-hold', '300px');
      for (const prop of ['offsetHeight', 'clientHeight'] as const) {
        vi.spyOn(HTMLElement.prototype, prop, 'get').mockImplementation(function (
          this: HTMLElement,
        ) {
          if (this.classList.contains('stage')) return 600;
          if (this.classList.contains('ep-head')) return 100;
          return 500;
        });
      }

      fixture = TestBed.createComponent(Reel);
      reel = fixture.componentInstance;
      fixture.detectChanges();
      await fixture.whenStable();
      observed.forEach((measure) => measure());
      fixture.detectChanges();
    });

    afterEach(() => {
      document.documentElement.style.removeProperty('--stage-top');
      document.documentElement.style.removeProperty('--ep-hold');
    });

    const scrollInto = (progress: number) => {
      host().getBoundingClientRect = () => ({ top: 146 - progress }) as DOMRect;
      TestBed.inject(ScrollPort).y.set(progress);
      TestBed.tick();
    };

    it('lays the track out from the measurements, one stage plus every stretch', () => {
      // Each 500px episode fits beside the 100px head below it: hold only.
      expect(reel.track()?.starts).toEqual([0, 300, 600, 900, 1200, 1500, 1800]);
      expect(host().style.height).toBe(`${600 + 7 * 300}px`);
    });

    it('opens the episode whose stretch the reader has scrolled into', () => {
      scrollInto(-200);
      expect(reel.openIndex()).toBe(0);

      scrollInto(650);
      expect(reel.openIndex()).toBe(2);

      scrollInto(299);
      expect(reel.openIndex()).toBe(0);
    });

    it('publishes how far through its hold the open episode is', () => {
      scrollInto(450);

      expect(cards()[1].style.getPropertyValue('--ep-hold-p')).toBe('0.500');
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
