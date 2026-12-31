import { TestBed } from '@angular/core/testing';

import { SCENES } from '../../content/scenes.content';
import { Journey } from './journey.container';

describe('Journey', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
      },
    );
    vi.stubGlobal('scrollTo', vi.fn());
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.unstubAllGlobals();
  });

  it('renders every heading of the 22 scenes, in order', async () => {
    const fixture = TestBed.createComponent(Journey);
    await fixture.whenStable();

    const headings = Array.from<HTMLElement>(
      fixture.nativeElement.querySelectorAll('main :is(h1, h2, h3)'),
    );
    const shown = headings.map((h) => h.textContent?.replace(/\s+/g, ' ').trim());
    const expected = SCENES.flatMap((scene) =>
      'role' in scene ? [scene.role, scene.headline] : [scene.headline],
    );

    expect(shown).toEqual(expected);
  });
});
