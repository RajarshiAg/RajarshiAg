import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PROFILE } from '../../content/profile.generated.content';
import type { ContactScene } from '../../interfaces';
import { ContactText } from './contact-text.component';

describe('ContactText', () => {
  const scene: ContactScene = { kind: 'contact', headline: 'Let’s talk.' };
  const { email, phone, linkedin, github } = PROFILE.contact;
  const writeText = vi.fn();
  let fixture: ComponentFixture<ContactText>;
  let el: HTMLElement;

  beforeEach(async () => {
    writeText.mockReset().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    fixture = TestBed.createComponent(ContactText);
    fixture.componentRef.setInput('scene', scene);
    await fixture.whenStable();
    el = fixture.nativeElement;
  });

  const anchors = () => Array.from(el.querySelectorAll('a'));
  const attributes = (name: string) => anchors().map((a) => a.getAttribute(name));

  it('heads the scene and offers email first', () => {
    expect(el.querySelector('h2')?.textContent).toBe('Let’s talk.');
    expect(el.querySelectorAll('ul > li > a')).toHaveLength(4);
    expect(attributes('href')).toEqual([
      `mailto:${email}`,
      `tel:${phone.replace(/[^\d+]/g, '')}`,
      linkedin,
      github,
      PROFILE.cv,
    ]);
  });

  it('opens only the profiles in a new tab, says so, and saves the resume', () => {
    expect(attributes('target')).toEqual([null, null, '_blank', '_blank', null]);
    expect(attributes('rel')).toEqual([null, null, 'noopener', 'noopener', null]);
    expect(attributes('download')).toEqual([null, null, null, null, '']);
    expect(anchors().map((a) => !!a.textContent?.includes('(opens in a new tab)'))).toEqual([
      false,
      false,
      true,
      true,
      false,
    ]);
  });

  it('copies the address and says that it did', async () => {
    el.querySelector('button')?.click();
    await fixture.whenStable();

    expect(writeText).toHaveBeenCalledWith(email);
    expect(el.querySelector('[role=status]')?.textContent).toBe('Email address copied');
  });

  it('claims nothing when the browser refuses to copy', async () => {
    writeText.mockRejectedValue(new Error('refused'));
    el.querySelector('button')?.click();
    await fixture.whenStable();

    expect(el.querySelector('[role=status]')?.textContent).toBe('');
  });
});
