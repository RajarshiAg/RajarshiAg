import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeroCenterpiece } from './hero-centerpiece.component';

describe('HeroCenterpiece', () => {
  let fixture: ComponentFixture<HeroCenterpiece>;
  let component: HeroCenterpiece;

  beforeEach(async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    await TestBed.configureTestingModule({
      imports: [HeroCenterpiece],
    }).compileComponents();

    fixture = TestBed.createComponent(HeroCenterpiece);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders with aria-hidden="true" for screen readers', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.getAttribute('aria-hidden')).toBe('true');
  });

  it('computes 3D tilt angles safely within bounds', () => {
    expect(Math.abs(component.tiltX())).toBeLessThanOrEqual(8);
    expect(Math.abs(component.tiltY())).toBeLessThanOrEqual(8);
  });
});
