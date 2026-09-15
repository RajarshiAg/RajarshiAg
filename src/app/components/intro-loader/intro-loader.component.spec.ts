import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IntroLoader } from './intro-loader.component';

describe('IntroLoader', () => {
  let fixture: ComponentFixture<IntroLoader>;
  let component: IntroLoader;

  const setReducedMotion = (reduce: boolean) => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('prefers-reduced-motion: reduce') ? reduce : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  };

  beforeEach(async () => {
    setReducedMotion(false);
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [IntroLoader],
    }).compileComponents();

    fixture = TestBed.createComponent(IntroLoader);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    setReducedMotion(false);
    sessionStorage.clear();
  });

  it('renders with aria-hidden="true"', () => {
    expect(fixture.nativeElement.getAttribute('aria-hidden')).toBe('true');
  });

  it('bypasses loader under reduced motion and emits ready', () => {
    setReducedMotion(true);
    const fixture2 = TestBed.createComponent(IntroLoader);
    let readyEmitted = false;
    fixture2.componentInstance.ready.subscribe(() => {
      readyEmitted = true;
    });
    fixture2.detectChanges();
    expect(fixture2.componentInstance.active()).toBe(false);
    expect(readyEmitted).toBe(true);
  });
});
