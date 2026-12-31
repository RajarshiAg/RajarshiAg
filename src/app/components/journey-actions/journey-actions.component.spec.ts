import { TestBed } from '@angular/core/testing';

import { PROFILE } from '../../content/profile.generated.content';
import { FilmClock } from '../../services/film-clock.service';
import { JourneyActions } from './journey-actions.component';

describe('JourneyActions', () => {
  const clock = { jumpTo: vi.fn() };

  async function links() {
    TestBed.configureTestingModule({ providers: [{ provide: FilmClock, useValue: clock }] });
    const fixture = TestBed.createComponent(JourneyActions);
    await fixture.whenStable();
    return Array.from<HTMLAnchorElement>(fixture.nativeElement.querySelectorAll('a'));
  }

  beforeEach(() => clock.jumpTo.mockClear());

  it('offers the resume as a download', async () => {
    const [resume] = await links();

    expect(resume.getAttribute('href')).toBe(PROFILE.cv);
    expect(resume.hasAttribute('download')).toBe(true);
  });

  it('jumps to the contact scene on a plain click', async () => {
    const [, contact] = await links();
    const click = new MouseEvent('click', { cancelable: true });
    contact.dispatchEvent(click);

    expect(contact.getAttribute('href')).toBe('#scene-21');
    expect(clock.jumpTo).toHaveBeenCalledWith(21, 0.85);
    expect(click.defaultPrevented).toBe(true);
  });

  it('leaves modified clicks to the browser', async () => {
    const [, contact] = await links();

    for (const key of ['ctrlKey', 'metaKey', 'shiftKey']) {
      const click = new MouseEvent('click', { cancelable: true, [key]: true });
      contact.dispatchEvent(click);
      expect(click.defaultPrevented).toBe(false);
    }
    expect(clock.jumpTo).not.toHaveBeenCalled();
  });
});
