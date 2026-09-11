import { vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Reel } from './reel';
import { EPISODES } from '../content/reel';
import { EpisodeFocus } from '../motion/episode-focus';
import { ScrollPort } from '../motion/scroll-port';
describe('Reel', () => {
    let fixture;
    let reel;
    let focus;
    const host = () => fixture.nativeElement;
    const heads = () => Array.from(host().querySelectorAll('.ep-head'));
    const cards = () => Array.from(host().querySelectorAll('.ep'));
    const scrollable = () => Element.prototype;
    beforeEach(async () => {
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
        card.querySelector('.skip').click();
        fixture.detectChanges();
        expect(card.dataset['skipped']).toBe('true');
        expect(cards()[1].dataset['skipped']).toBe('false');
    });
    it('next advances one episode', () => {
        cards()[0].querySelector('.next button').click();
        fixture.detectChanges();
        expect(reel.openIndex()).toBe(1);
    });
    it('stops at the last episode, whose control is disabled', () => {
        const last = EPISODES.length - 1;
        reel.chooseEpisode(last);
        fixture.detectChanges();
        const button = cards()[last].querySelector('.next button');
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
        const reachFocusLine = (index) => {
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
            const place = (card, tops, bottom) => {
                let call = 0;
                card.getBoundingClientRect = vi.fn(() => ({ top: tops[Math.min(call++, tops.length - 1)], bottom }));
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
    });
});
