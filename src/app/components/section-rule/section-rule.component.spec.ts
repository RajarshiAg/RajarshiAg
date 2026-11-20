import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SectionRule } from './section-rule.component';

describe('SectionRule', () => {
  let fixture: ComponentFixture<SectionRule>;

  beforeEach(async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    await TestBed.configureTestingModule({ imports: [SectionRule] }).compileComponents();
    fixture = TestBed.createComponent(SectionRule);
    fixture.componentRef.setInput('label', 'What I did');
    fixture.detectChanges();
  });

  it('prints its label', () => {
    expect(fixture.nativeElement.querySelector('.mono')?.textContent).toContain('What I did');
  });

  it('hides the rule itself from assistive technology', () => {
    expect(fixture.nativeElement.querySelector('.bar')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('omits the note element entirely when no note is given', () => {
    expect(fixture.nativeElement.querySelector('.note')).toBeNull();
  });

  it('renders the note when one is given', () => {
    fixture.componentRef.setInput('note', '06 episodes');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.note')?.textContent).toContain('06 episodes');
  });

  it('wires the rule to the reveal directive', async () => {
    // The collapsed state is applied at runtime and never served, so a
    // prerendered or JS-off reader sees a finished rule (BRIEF.md §6, motion 5).
    // Here the directive has run, which is what proves it is attached at all.
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.bar')?.dataset['reveal']).toBe('pending');
  });
});
