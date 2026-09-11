import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Reel } from './reel';
import { EPISODES } from '../content/reel';

describe('Reel', () => {
  let fixture: ComponentFixture<Reel>;
  let reel: Reel;

  const host = () => fixture.nativeElement as HTMLElement;
  const heads = () => Array.from(host().querySelectorAll<HTMLButtonElement>('.ep-head'));
  const cards = () => Array.from(host().querySelectorAll<HTMLElement>('.ep'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Reel] }).compileComponents();
    fixture = TestBed.createComponent(Reel);
    reel = fixture.componentInstance;
    fixture.detectChanges();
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

  it('skip reveals that episode\'s numbers and retires its own control', () => {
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
    reel.open(last);
    fixture.detectChanges();

    const button = cards()[last].querySelector<HTMLButtonElement>('.next button')!;
    expect(button.disabled).toBe(true);

    reel.next(last);
    expect(reel.openIndex()).toBe(last);
  });

  it('marks the open episode for the HUD', () => {
    expect(reel.mark()).toBe('01 / 07');
    reel.open(6);
    expect(reel.mark()).toBe('07 / 07');
  });
});
