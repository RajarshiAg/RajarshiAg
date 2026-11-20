import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Page } from './page.container';
import { ThemeService } from '../../services/theme.service';
import { ABOUT } from '../../content/about.content';
import { EDUCATION } from '../../content/education.content';
import { BELIEFS } from '../../content/beliefs.content';
import { PROFILE } from '../../content/profile.generated.content';

describe('Page', () => {
  const stubReducedMotion = (reduce: boolean) => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('prefers-reduced-motion: reduce') ? reduce : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  };

  beforeEach(async () => {
    stubReducedMotion(false);
    await TestBed.configureTestingModule({ imports: [Page] }).compileComponents();
  });

  afterEach(() => {
    stubReducedMotion(false);
    TestBed.resetTestingModule();
  });

  const render = () => {
    const fixture = TestBed.createComponent(Page);
    fixture.detectChanges();
    return fixture;
  };

  it('offers a skip link straight to the work', () => {
    const link = render().nativeElement.querySelector('.skip-link') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('#reel');
  });

  it('titles the document from the profile, never from a retyped string', () => {
    render();
    expect(TestBed.inject(Title).getTitle()).toBe(
      `${PROFILE.identity.name} — ${PROFILE.identity.headline}`,
    );
  });

  it('renders one tenet per belief, and one timeline entry per record in each band', () => {
    const el = render().nativeElement as HTMLElement;
    expect(el.querySelectorAll('.tenet').length).toBe(BELIEFS.length);
    // Education and Further work share .timeline-item, so each band is counted
    // on its own — otherwise the two totals mask each other.
    expect(el.querySelectorAll('.timeline-list:not(.further) .timeline-item').length).toBe(
      EDUCATION.length,
    );
    expect(el.querySelectorAll('.further .timeline-item').length).toBe(ABOUT.length);
  });

  it('reveals the page immediately under reduced motion, with no loader to wait on', () => {
    stubReducedMotion(true);
    expect(render().componentInstance.pageRevealed()).toBe(true);
  });

  it('holds the reveal until the loader reports ready when motion is allowed', () => {
    const fixture = render();
    expect(fixture.componentInstance.pageRevealed()).toBe(false);

    fixture.componentInstance.onLoaderReady();
    expect(fixture.componentInstance.pageRevealed()).toBe(true);
  });

  it('cycles the theme through the service', () => {
    const fixture = render();
    const theme = TestBed.inject(ThemeService);
    const before = theme.mode();

    fixture.componentInstance.cycleTheme();

    expect(theme.mode()).not.toBe(before);
    expect(fixture.componentInstance.themeLabel()).toBe(theme.mode().toUpperCase());
  });

  it('parses credentials and renders whole-word tilt elements for the name', () => {
    const fixture = render();
    const component = fixture.componentInstance;
    expect(component.parsedCredentials().lead).toBe('Full-Stack Engineer');
    expect(component.parsedCredentials().tokens).toContain('Angular');

    const el = fixture.nativeElement as HTMLElement;
    const wordTilts = el.querySelectorAll('.word-tilt');
    expect(wordTilts.length).toBe(PROFILE.identity.name.split(' ').length);

    // Test pointer handlers safely
    const firstWord = wordTilts[0] as HTMLElement;
    firstWord.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 200, height: 80 } as DOMRect);

    component.onWordPointerMove(
      new PointerEvent('pointermove', { clientX: 150, clientY: 50 }),
    );
    component.onWordPointerLeave(new PointerEvent('pointerleave'));
  });
});
