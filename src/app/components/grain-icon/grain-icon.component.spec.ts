import { TestBed } from '@angular/core/testing';

import { GRAIN_ICONS } from '../../content/grain-icons.content';
import { GrainIcon } from './grain-icon.component';

describe('GrainIcon', () => {
  it('draws one square for each grain and stays out of the accessibility tree', async () => {
    const fixture = TestBed.createComponent(GrainIcon);
    fixture.componentRef.setInput('name', 'mail');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const grains = GRAIN_ICONS.mail.join('').split('#').length - 1;
    expect(host.querySelector('path')?.getAttribute('d')?.match(/M/g)).toHaveLength(grains);
    expect(host.getAttribute('aria-hidden')).toBe('true');
  });

  it.each(Object.entries(GRAIN_ICONS))('%s fits its square', (_, rows) => {
    expect(rows.length).toBeLessThanOrEqual(11);
    rows.forEach((row) => expect(row).toHaveLength(11));
  });
});
