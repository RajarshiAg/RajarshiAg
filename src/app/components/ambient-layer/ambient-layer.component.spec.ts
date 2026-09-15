import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AmbientLayer } from './ambient-layer.component';
import { PointerTracker } from '../../services/pointer-tracker.service';

describe('AmbientLayer', () => {
  let fixture: ComponentFixture<AmbientLayer>;
  let component: AmbientLayer;
  let tracker: PointerTracker;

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
    await TestBed.configureTestingModule({
      imports: [AmbientLayer],
    }).compileComponents();

    fixture = TestBed.createComponent(AmbientLayer);
    component = fixture.componentInstance;
    tracker = TestBed.inject(PointerTracker);
    fixture.detectChanges();
  });

  afterEach(() => {
    setReducedMotion(false);
  });

  it('renders ambient backdrop with aria-hidden="true"', () => {
    const el = fixture.nativeElement.querySelector('.ambient-backdrop');
    expect(el).not.toBeNull();
    expect(el.getAttribute('aria-hidden')).toBe('true');
  });

  it('evaluates to "none" under reduced motion', () => {
    setReducedMotion(true);
    expect(component.mesh1Transform()).toBe('none');
    expect(component.mesh2Transform()).toBe('none');
    expect(component.gridTransform()).toBe('none');
  });

  it('computes 3D transforms when pointer fine tracking is active', () => {
    tracker.isFine.set(true);
    tracker.nx.set(0.75);
    tracker.ny.set(0.25);

    expect(component.mesh1Transform()).toContain('translate3d');
    expect(component.mesh2Transform()).toContain('translate3d');
    expect(component.gridTransform()).toContain('perspective');
  });
});
