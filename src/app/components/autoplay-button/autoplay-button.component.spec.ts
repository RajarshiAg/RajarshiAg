import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AutoScroll } from '../../services/auto-scroll.service';
import { FilmClock } from '../../services/film-clock.service';
import { AutoplayButton } from './autoplay-button.component';

describe('AutoplayButton', () => {
  const playing = signal(false);
  const calm = signal(false);
  const autoScroll = { playing, play: vi.fn(), pause: vi.fn() };

  const render = async () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: FilmClock,
          useValue: { mode: signal('film'), calm, onFrame: () => () => undefined },
        },
        { provide: AutoScroll, useValue: autoScroll },
      ],
    });
    const fixture = TestBed.createComponent(AutoplayButton);
    await fixture.whenStable();
    const button = (): HTMLButtonElement | null => fixture.nativeElement.querySelector('button');
    return { fixture, button };
  };

  it('plays, then offers to pause', async () => {
    const { fixture, button } = await render();
    expect(button()?.getAttribute('aria-label')).toBe('Autoplay the journey');
    button()?.click();
    expect(autoScroll.play).toHaveBeenCalledWith(fixture.nativeElement);

    playing.set(true);
    await fixture.whenStable();
    expect(button()?.getAttribute('aria-label')).toBe('Pause autoplay');
    button()?.click();
    expect(autoScroll.pause).toHaveBeenCalled();
  });

  it('is not offered to a reader who asked for less movement', async () => {
    calm.set(true);
    const { button } = await render();
    expect(button()).toBeNull();
  });
});
