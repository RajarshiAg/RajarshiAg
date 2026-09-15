import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Reveal } from './reveal.directive';

@Component({
  imports: [Reveal],
  template: '<span class="bar" appReveal></span>',
})
class Host {}

describe('Reveal', () => {
  const stubReducedMotion = (reduce: boolean) => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('prefers-reduced-motion: reduce') ? reduce : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  };

  afterEach(() => {
    stubReducedMotion(false);
    TestBed.resetTestingModule();
  });

  const render = async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture.nativeElement.querySelector('.bar') as HTMLElement;
  };

  it('collapses the rule at runtime so the served markup shows it finished', async () => {
    stubReducedMotion(false);
    const observe = vi.fn();
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe = observe;
        disconnect = vi.fn();
        constructor(_cb: unknown) {}
      },
    );

    const bar = await render();
    expect(bar.dataset['reveal']).toBe('pending');
    expect(observe).toHaveBeenCalledWith(bar);
  });

  it('leaves the rule alone under reduced motion', async () => {
    stubReducedMotion(true);
    const bar = await render();
    expect(bar.dataset['reveal']).toBeUndefined();
  });
});
