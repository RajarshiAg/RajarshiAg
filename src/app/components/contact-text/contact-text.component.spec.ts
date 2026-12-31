import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CONTACT_LINKS } from '../../content/contact.content';
import { PROFILE } from '../../content/profile.generated.content';
import { Scene } from '../../directives/scene.directive';
import type { ContactScene } from '../../interfaces/scene-content.interface';
import { FilmClock } from '../../services/film-clock.service';
import { ContactText } from './contact-text.component';

@Component({
  imports: [Scene, ContactText],
  template: `<section [appScene]="0">
    <app-contact-text [scene]="scene" [links]="links" />
  </section>`,
})
class Host {
  readonly scene: ContactScene = { kind: 'contact', headline: 'Let’s talk.' };
  readonly links = CONTACT_LINKS;
}

describe('ContactText', () => {
  const clock = { register: () => () => undefined, onProgress: () => () => undefined };
  let el: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [{ provide: FilmClock, useValue: clock }] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    el = fixture.nativeElement;
  });

  const anchors = () => Array.from(el.querySelectorAll('a'));

  it('heads the scene and lists the links', () => {
    expect(el.querySelector('h2')?.textContent).toBe('Let’s talk.');
    expect(el.querySelectorAll('ul > li > a')).toHaveLength(5);
  });

  it('points each link at the profile', () => {
    const { email, linkedin, github } = PROFILE.contact;

    expect(anchors().map((a) => a.getAttribute('href'))).toEqual([
      `mailto:${email}`,
      'tel:+917014130306',
      linkedin,
      github,
      PROFILE.cv,
    ]);
  });

  it('names each link, saying which open a new tab', () => {
    expect(anchors().map((a) => a.textContent?.replace(/\s+/g, ' ').trim())).toEqual([
      'Email',
      'Phone',
      'LinkedIn (opens in a new tab)',
      'GitHub (opens in a new tab)',
      'CV',
    ]);
  });

  it('opens only the profiles in a new tab and downloads the CV', () => {
    const links = anchors();

    expect(links.map((a) => a.getAttribute('target'))).toEqual([
      null,
      null,
      '_blank',
      '_blank',
      null,
    ]);
    expect(links.map((a) => a.getAttribute('rel'))).toEqual([
      null,
      null,
      'noopener',
      'noopener',
      null,
    ]);
    expect(links.map((a) => a.hasAttribute('download'))).toEqual([
      false,
      false,
      false,
      false,
      true,
    ]);
  });
});
