import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MetricTile } from './metric-tile.component';
import type { Metric } from '../../interfaces';

describe('MetricTile', () => {
  let fixture: ComponentFixture<MetricTile>;

  const render = (metric: Metric) => {
    fixture = TestBed.createComponent(MetricTile);
    fixture.componentRef.setInput('metric', metric);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [MetricTile] }).compileComponents();
  });

  it('shows the baseline and an announced "to" when a before value exists', () => {
    const el = render({
      label: 'Turnaround',
      before: '3 days',
      after: '4 hours',
      condition: 'Human analyst time only.',
    });

    expect(el.querySelector('.n')?.textContent).toContain('3 days');
    expect(el.querySelector('.n')?.textContent).toContain('4 hours');
    // The arrow is decorative, so the relationship is spoken by .sr-only instead.
    expect(el.querySelector('.sr-only')?.textContent).toBe('to');
    expect(el.querySelector('small[aria-hidden="true"]')).not.toBeNull();
  });

  it('shows the value alone where no truthful baseline exists', () => {
    const el = render({
      label: 'Reports generated',
      before: null,
      after: '1,200',
      condition: 'No baseline recorded.',
    });

    expect(el.querySelector('.sr-only')).toBeNull();
    expect(el.querySelector('.n')?.textContent?.trim()).toBe('1,200');
  });

  it('always prints the condition, so a figure cannot be shown unqualified', () => {
    const el = render({
      label: 'Turnaround',
      before: null,
      after: '4 hours',
      condition: 'Human analyst time only.',
    });

    expect(el.querySelector('.c')?.textContent).toBe('Human analyst time only.');
  });

  it('marks the host as accented only when the metric asks for it', () => {
    const base: Metric = { label: 'L', before: null, after: 'A', condition: 'C' };

    expect(render(base).getAttribute('data-accent')).toBeNull();
    expect(render({ ...base, accent: true }).getAttribute('data-accent')).toBe('true');
  });
});
