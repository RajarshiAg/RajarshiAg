import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { FULL_STORY_PAGE } from '../../content/full-story-page.content';
import { LANDING_PAGE } from '../../content/landing-page.content';
import { STORY_PAGE } from '../../services/story-page.token';
import { routes } from '../../app.routes';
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
    vi.stubGlobal('visualViewport', null);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.unstubAllGlobals();
  });

  const headings = (host: Element): (string | undefined)[] =>
    Array.from(host.querySelectorAll('main :is(h1, h2, h3)'), (heading) =>
      heading.textContent?.replace(/\s+/g, ' ').trim(),
    );

  it.each([LANDING_PAGE, FULL_STORY_PAGE])(
    'renders every heading of $path in order',
    async (page) => {
      TestBed.configureTestingModule({
        providers: [provideRouter([]), { provide: STORY_PAGE, useValue: page }],
      });
      const fixture = TestBed.createComponent(Journey);
      await fixture.whenStable();

      const expected = page.scenes.flatMap((scene) => {
        if (scene.kind === 'rundown')
          return [scene.headline, ...scene.projects.map(({ name }) => name)];
        return 'role' in scene ? [scene.role, scene.headline] : [scene.headline];
      });
      expect(headings(fixture.nativeElement)).toEqual(expected);
      expect(document.title).toBe(page.title);
    },
  );

  it('goes from one page to the other, taking the keyboard along', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create('/');
    document.body.append(harness.fixture.nativeElement);
    expect(document.activeElement?.tagName).not.toBe('MAIN');

    await harness.navigateByUrl('/full-story#scene-5');

    expect(headings(harness.fixture.nativeElement)).toHaveLength(
      FULL_STORY_PAGE.scenes.flatMap((scene) => ('role' in scene ? [0, 0] : [0])).length,
    );
    expect(document.activeElement?.tagName).toBe('MAIN');
  });
});
