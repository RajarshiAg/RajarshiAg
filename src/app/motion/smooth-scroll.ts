import type { DestroyRef } from '@angular/core';
import Lenis from 'lenis';
import { prefersReducedMotion } from './reduced-motion';

/**
 * Smooth scroll (BRIEF.md §6, motion 1). Browser-only, and never constructed
 * under reduced motion — native scrolling and keyboard focus stay untouched.
 * Call from `afterNextRender`.
 */
export function initSmoothScroll(destroyRef: DestroyRef): void {
  if (prefersReducedMotion()) return;

  const lenis = new Lenis({ duration: 1.05 });
  let frame = 0;

  const raf = (time: number) => {
    lenis.raf(time);
    frame = requestAnimationFrame(raf);
  };
  frame = requestAnimationFrame(raf);

  destroyRef.onDestroy(() => {
    cancelAnimationFrame(frame);
    lenis.destroy();
  });
}
