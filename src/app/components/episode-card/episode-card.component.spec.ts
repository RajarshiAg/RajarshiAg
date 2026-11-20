import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EpisodeCard } from './episode-card.component';
import { EPISODES } from '../../content/reel.content';

describe('EpisodeCard', () => {
  let fixture: ComponentFixture<EpisodeCard>;
  let component: EpisodeCard;
  const episode = EPISODES[0];

  const el = () => fixture.nativeElement as HTMLElement;
  const head = () => el().querySelector('.ep-head') as HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [EpisodeCard] }).compileComponents();

    fixture = TestBed.createComponent(EpisodeCard);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('episode', episode);
    fixture.componentRef.setInput('index', 0);
    fixture.componentRef.setInput('total', EPISODES.length);
    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('last', false);
    fixture.detectChanges();
  });

  it('pads the mark to "01 / 06" form', () => {
    expect(component.mark()).toBe(`01 / ${String(EPISODES.length).padStart(2, '0')}`);
  });

  it('ties the head to the body it controls', () => {
    expect(head().getAttribute('aria-controls')).toBe(component.bodyId());
    expect(el().querySelector('.ep-body')?.id).toBe(component.bodyId());
  });

  it('reports its open state on the head and the host', () => {
    expect(head().getAttribute('aria-expanded')).toBe('true');
    expect(el().getAttribute('data-open')).toBe('true');

    fixture.componentRef.setInput('open', false);
    fixture.detectChanges();

    expect(head().getAttribute('aria-expanded')).toBe('false');
    expect(el().getAttribute('data-open')).toBe('false');
  });

  it('emits on a head press', () => {
    let pressed = 0;
    component.headPressed.subscribe(() => (pressed += 1));
    head().click();
    expect(pressed).toBe(1);
  });

  it('emits on a next press and disables that control on the last episode', () => {
    const next = el().querySelector('.next button') as HTMLButtonElement;
    let pressed = 0;
    component.nextPressed.subscribe(() => (pressed += 1));

    next.click();
    expect(pressed).toBe(1);
    expect(next.textContent).toContain('Next');

    fixture.componentRef.setInput('last', true);
    fixture.detectChanges();

    expect(next.disabled).toBe(true);
    expect(next.textContent).toContain('End');
  });

  it('renders a tile for every metric the episode publishes', () => {
    expect(el().querySelectorAll('app-metric-tile').length).toBe(episode.metrics.length);
  });
});
