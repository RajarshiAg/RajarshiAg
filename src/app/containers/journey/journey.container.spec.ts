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

  it('renders all 22 headlines, in order', async () => {
    const fixture = TestBed.createComponent(Journey);
    await fixture.whenStable();

    const headings = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('main h2'));
    const shown = headings.map((h) => h.textContent?.replace(/\s+/g, ' ').trim());

    expect(shown).toHaveLength(22);
    expect(shown).toEqual(SCENES.map((scene) => scene.headline));
  });
});
