import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { FilmClock } from '../services/film-clock.service';
import { Motion } from './motion.directive';
import { Scene } from './scene.directive';

@Component({
  imports: [Scene, Motion],
  template: `<section [appScene]="2">
    @if (shown()) {
      <p appMotion="column">Role</p>
    }
  </section>`,
})
class Host {
  readonly shown = signal(true);
}

describe('Motion', () => {
  let listener: (progress: number) => void;
  const unsubscribe = vi.fn();
  const calls: string[] = [];
  const clock = {
    register: vi.fn((scene: number) => {
      calls.push(`register ${scene}`);
      return vi.fn();
    }),
    onProgress: vi.fn((scene: number, next: (progress: number) => void) => {
      calls.push(`subscribe ${scene}`);
      listener = next;
      next(0);
      return unsubscribe;
    }),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    calls.length = 0;
    TestBed.configureTestingModule({ providers: [{ provide: FilmClock, useValue: clock }] });
  });

  afterEach(() => vi.unstubAllGlobals());

  const render = async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const text = () => fixture.nativeElement.querySelector('p') as HTMLElement;
    return { fixture, text };
  };

  it('subscribes to its scene after the scene has registered', async () => {
    await render();

    expect(calls).toEqual(['register 2', 'subscribe 2']);
  });

  it('writes opacity and transform as progress changes', async () => {
    const { text } = await render();

    listener(0.31);
    expect(Number(text().style.opacity)).toBe(0.5);
    expect(text().style.transform).toBe('translateY(14.00px)');
    expect(text().dataset['unseen']).toBe('false');

    listener(0.5);
    expect(Number(text().style.opacity)).toBe(1);
    expect(text().style.transform).toBe('translateY(0.00px)');
  });

  it('marks text too faint to see', async () => {
    const { text } = await render();

    expect(text().dataset['unseen']).toBe('true');
    listener(0.202);
    expect(text().dataset['unseen']).toBe('true');
    listener(0.203);
    expect(text().dataset['unseen']).toBe('false');
  });

  it('leaves server-rendered HTML unstyled', async () => {
    vi.stubGlobal('ngServerMode', true);

    const { text } = await render();

    expect(text().getAttribute('style')).toBeNull();
    expect(text().dataset['unseen']).toBeUndefined();
    expect(clock.onProgress).not.toHaveBeenCalled();
    expect(clock.register).not.toHaveBeenCalled();
  });

  it('unsubscribes when destroyed', async () => {
    const { fixture } = await render();
    expect(unsubscribe).not.toHaveBeenCalled();

    fixture.componentInstance.shown.set(false);
    await fixture.whenStable();

    expect(unsubscribe).toHaveBeenCalledOnce();
  });
});
