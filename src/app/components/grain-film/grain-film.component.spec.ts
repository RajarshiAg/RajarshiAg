import { TestBed } from '@angular/core/testing';

import { FULL_STORY_PAGE } from '../../content/full-story-page.content';
import { FilmClock } from '../../services/film-clock.service';
import { STORY_PAGE } from '../../services/story-page.token';
import { GrainFilm } from './grain-film.component';

async function render() {
  const fixture = TestBed.createComponent(GrainFilm);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
}

describe('GrainFilm', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [FilmClock, { provide: STORY_PAGE, useValue: FULL_STORY_PAGE }],
    }),
  );

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders hidden from assistive tech and survives without canvas support', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    const fixture = await render();
    const host: HTMLElement = fixture.nativeElement;

    expect(host.getAttribute('aria-hidden')).toBe('true');
    expect(host.querySelector('canvas')).not.toBeNull();
    expect(host.querySelectorAll('span')).toHaveLength(3);
    expect(() => fixture.destroy()).not.toThrow();
  });

  it('draws a still scene once, until the scene changes', async () => {
    const context = {
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      fillRect: vi.fn(),
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(((type: string) =>
      type === '2d' ? context : null) as HTMLCanvasElement['getContext']);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(400);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(300);
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    vi.stubGlobal(
      'Image',
      class {
        src = '';
        decode = () => Promise.reject(new Error('no image'));
      },
    );
    const clock = TestBed.inject(FilmClock);
    let frame: (now: number) => void = () => undefined;
    const stop = vi.fn();
    vi.spyOn(clock, 'onFrame').mockImplementation((listener) => {
      frame = listener;
      return stop;
    });
    clock.calm.set(true);
    clock.stageHeight = 300;

    const fixture = await render();
    await new Promise((done) => setTimeout(done));
    frame(16);
    frame(32);
    expect(context.clearRect).toHaveBeenCalledTimes(1);

    clock.chapter.set(2);
    frame(48);
    expect(context.clearRect).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.querySelector('span').textContent).toBe('vector matching');

    fixture.destroy();
    expect(stop).toHaveBeenCalled();
  });
});
