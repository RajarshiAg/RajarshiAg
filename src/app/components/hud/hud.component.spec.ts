import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Hud } from './hud.component';
import { PointerTracker } from '../../services/pointer-tracker.service';
import { SectionTracker } from '../../services/section-tracker.service';

describe('Hud', () => {
  let fixture: ComponentFixture<Hud>;
  let pointer: PointerTracker;
  let sections: SectionTracker;

  beforeEach(async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    await TestBed.configureTestingModule({ imports: [Hud] }).compileComponents();
    fixture = TestBed.createComponent(Hud);
    pointer = TestBed.inject(PointerTracker);
    sections = TestBed.inject(SectionTracker);
    fixture.detectChanges();
  });

  it('prints the scroll readout to two decimals', () => {
    expect(fixture.nativeElement.querySelector('.hud-scrl')?.textContent).toContain('SCRL 0.00');
  });

  it('withholds the cursor readout until a fine pointer is present', () => {
    expect(fixture.nativeElement.querySelector('.hud-crsr')).toBeNull();

    pointer.isFine.set(true);
    pointer.x.set(120);
    pointer.y.set(340);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.hud-crsr')?.textContent).toContain('CRSR 120 340');
  });

  it('follows the tracked section', () => {
    sections.current.set({ number: '02', name: 'The impact' });
    fixture.detectChanges();

    const text = fixture.nativeElement.querySelector('.hud-section')?.textContent;
    expect(text).toContain('02');
    expect(text).toContain('The impact');
  });
});
