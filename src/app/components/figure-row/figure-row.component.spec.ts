import { TestBed } from '@angular/core/testing';

import { FigureRow } from './figure-row.component';

const FIGURES = [
  { value: '100%', label: 'of triage automated' },
  { value: '99 / 97', label: 'recall and precision, %' },
];

describe('FigureRow', () => {
  it('lists each value under the label that names it', async () => {
    const fixture = TestBed.createComponent(FigureRow);
    fixture.componentRef.setInput('figures', FIGURES);
    await fixture.whenStable();

    const groups = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('dl > div'));
    const pairs = groups.map((group) =>
      Array.from(group.children, (child) => [child.tagName, child.textContent?.trim()]),
    );

    expect(pairs).toEqual(
      FIGURES.map(({ value, label }) => [
        ['DT', label],
        ['DD', value],
      ]),
    );
  });
});
