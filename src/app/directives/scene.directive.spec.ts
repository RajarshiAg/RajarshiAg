import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { FilmClock } from '../services/film-clock.service';
import type { PageMode } from '../types/page-mode';
import { Scene } from './scene.directive';

@Component({
  imports: [Scene],
  template: `<section [appScene]="3">
    <a href="#plain">Plain</a>
    <div data-motion class="outer">
      <p data-motion class="inner"><a href="#moving">Moving</a></p>
    </div>
  </section>`,
})
class Host {}

describe('Scene', () => {
  const unregister = vi.fn();
  const chapter = signal(3);
  const mode = signal<PageMode>('film');
  const clock = { chapter, mode, register: vi.fn(() => unregister), jumpTo: vi.fn() };

  beforeEach(() => {
    vi.clearAllMocks();
    chapter.set(3);
    mode.set('film');
    TestBed.configureTestingModule({ providers: [{ provide: FilmClock, useValue: clock }] });
  });

  const render = async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const find = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;
    const focus = (href: string) =>
      find(`a[href="${href}"]`).dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    return { fixture, find, focus };
  };

  it('registers its element and unregisters when destroyed', async () => {
    const { fixture, find } = await render();

    expect(clock.register).toHaveBeenCalledExactlyOnceWith(3, find('section'));
    expect(find('section').classList).toContain('scene');
    expect(unregister).not.toHaveBeenCalled();

    fixture.destroy();
    expect(unregister).toHaveBeenCalledOnce();
  });

  it('jumps to itself when focus lands while another scene is in front', async () => {
    const { focus } = await render();
    chapter.set(1);

    focus('#plain');

    expect(clock.jumpTo).toHaveBeenCalledExactlyOnceWith(3, 0.8);
  });

  it.each(['.outer', '.inner'])('jumps when the focused text has faded at %s', async (selector) => {
    const { find, focus } = await render();
    find(selector).style.opacity = '0.000';

    focus('#moving');

    expect(clock.jumpTo).toHaveBeenCalledExactlyOnceWith(3, 0.8);
  });

  it('stays put when the focused text is already up', async () => {
    const { find, focus } = await render();
    find('.outer').style.opacity = '1.000';
    find('.inner').style.opacity = '0.580';

    focus('#moving');
    focus('#plain');

    expect(clock.jumpTo).not.toHaveBeenCalled();
  });

  it('leaves the scroll alone on a plain flow page', async () => {
    const { find, focus } = await render();
    mode.set('flow');
    chapter.set(1);
    find('.outer').style.opacity = '0.000';

    focus('#moving');

    expect(clock.jumpTo).not.toHaveBeenCalled();
  });
});
