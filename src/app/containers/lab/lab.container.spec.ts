import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { Lab } from './lab.container';
import { ThemeService } from '../../services/theme.service';
import { PROFILE } from '../../content/profile.generated.content';

describe('Lab', () => {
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
    await TestBed.configureTestingModule({
      imports: [Lab],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    stubReducedMotion(false);
    TestBed.resetTestingModule();
  });

  const render = () => {
    const fixture = TestBed.createComponent(Lab);
    fixture.detectChanges();
    return fixture;
  };

  it('creates the prototype lab component and sets document title', () => {
    render();
    expect(TestBed.inject(Title).getTitle()).toContain('Hero Prototype Lab');
  });

  it('defaults to Dancing Script font, whole-word 3D tilt effect, and Architectural Slash layout', () => {
    const fixture = render();
    const component = fixture.componentInstance;
    expect(component.selectedFont()).toBe('dancing-script');
    expect(component.selectedEffect()).toBe('word-tilt');
    expect(component.fixedLayout).toBe('architectural-slash');
    expect(component.fixedTracking).toBe('0.015em');
    expect(component.fixedLeading).toBe('1.14');
  });

  it('allows switching font, effect, and view mode', () => {
    const fixture = render();
    const component = fixture.componentInstance;

    component.setFont('panchang');
    expect(component.selectedFont()).toBe('panchang');

    component.setEffect('letter-spring');
    expect(component.selectedEffect()).toBe('letter-spring');

    component.setViewMode('split');
    expect(component.viewMode()).toBe('split');
  });

  it('parses credentials into lead title and stack tokens', () => {
    const fixture = render();
    const parsed = fixture.componentInstance.parsedCredentials();
    expect(parsed.lead).toBe('Full-Stack Engineer');
    expect(parsed.tokens).toContain('Angular');
    expect(parsed.tokens).toContain('Node');
  });

  it('cycles theme through ThemeService', () => {
    const fixture = render();
    const theme = TestBed.inject(ThemeService);
    const before = theme.mode();

    fixture.componentInstance.cycleTheme();
    expect(theme.mode()).not.toBe(before);
  });

  it('computes a human-readable choice summary including Outfit secondary', () => {
    const fixture = render();
    const summary = fixture.componentInstance.choiceSummary();
    expect(summary).toContain('Dancing Script');
    expect(summary).toContain('Outfit');
    expect(summary).toContain('Kinetic 3D Tilt');
  });

  it('splits words into individual characters for per-letter interaction', () => {
    const fixture = render();
    const chars = fixture.componentInstance.getWordChars('Rajarshi');
    expect(chars).toEqual(['R', 'a', 'j', 'a', 'r', 's', 'h', 'i']);
  });
});
