import { __decorate } from "tslib";
import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';
import { prefersReducedMotion } from './reduced-motion';
/**
 * Draws a hairline in as its section enters (BRIEF.md §6, motion 5).
 *
 * The collapsed state is applied by this directive at runtime, never in the
 * served markup — so the prerendered document, a JS-off visitor and a
 * reduced-motion visitor all see the rule at its final state.
 */
let Reveal = class Reveal {
    el = inject(ElementRef);
    constructor() {
        const destroyRef = inject(DestroyRef);
        afterNextRender(() => {
            if (prefersReducedMotion())
                return;
            const node = this.el.nativeElement;
            node.dataset['reveal'] = 'pending';
            const io = new IntersectionObserver(([entry]) => {
                if (!entry.isIntersecting)
                    return;
                node.dataset['reveal'] = 'in';
                io.disconnect();
            }, { threshold: 0.01 });
            io.observe(node);
            destroyRef.onDestroy(() => io.disconnect());
        });
    }
};
Reveal = __decorate([
    Directive({
        selector: '[appReveal]',
    })
], Reveal);
export { Reveal };
