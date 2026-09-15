import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';
import { prefersReducedMotion } from '../helpers/reduced-motion.helper';

/**
 * Draws a hairline in as its section enters (BRIEF.md §6, motion 5).
 *
 * The collapsed state is applied by this directive at runtime, never in the
 * served markup — so the prerendered document, a JS-off visitor and a
 * reduced-motion visitor all see the rule at its final state.
 */
@Directive({
  selector: '[appReveal]',
})
export class Reveal {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (prefersReducedMotion()) return;

      const node = this.el.nativeElement;
      node.dataset['reveal'] = 'pending';

      const io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          node.dataset['reveal'] = 'in';
          io.disconnect();
        },
        { threshold: 0.01 },
      );
      io.observe(node);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }
}
