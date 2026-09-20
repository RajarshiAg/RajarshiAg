import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeroDither, DITHER_CONFIG } from './hero-dither.component';
import { PointerTracker } from '../../services/pointer-tracker.service';
import { ThemeService } from '../../services/theme.service';

describe('HeroDither', () => {
  let fixture: ComponentFixture<HeroDither>;
  let component: HeroDither;

  const stubBrowserApis = (reducedMotion = false, finePointer = true) => {
    vi.stubGlobal('matchMedia', (query: string) => {
      let matches = false;
      if (query.includes('prefers-reduced-motion: reduce')) matches = reducedMotion;
      if (query.includes('(pointer: fine)')) matches = finePointer;
      return {
        matches,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      };
    });

    vi.stubGlobal('IntersectionObserver', class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    });

    vi.stubGlobal('ResizeObserver', class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    });
  };

  beforeEach(async () => {
    stubBrowserApis(false, true);

    await TestBed.configureTestingModule({
      imports: [HeroDither],
      providers: [PointerTracker, ThemeService],
    }).compileComponents();

    fixture = TestBed.createComponent(HeroDither);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders canvas with aria-hidden="true"', () => {
    const canvas = fixture.nativeElement.querySelector('canvas');
    expect(canvas).not.toBeNull();
    expect(canvas.getAttribute('aria-hidden')).toBe('true');
  });

  it('exposes configurable wave speed in DITHER_CONFIG', () => {
    expect(DITHER_CONFIG.waveSpeed).toBeGreaterThan(0.0005);
    expect(DITHER_CONFIG.waveSpeed).toBeLessThan(0.005);
  });
});
