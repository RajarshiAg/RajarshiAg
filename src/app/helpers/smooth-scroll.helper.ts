import type { DestroyRef } from '@angular/core';
import type { ScrollPort } from '../services/scroll-port.service';
import Lenis from 'lenis';
import { prefersReducedMotion } from './reduced-motion.helper';

/**
 * Smooth scroll (BRIEF.md §6, motion 1). Browser-only, never constructed under
 * reduced motion — native scrolling and keyboard focus stay untouched — and
 * called exactly once, from the root component.
 *
 * This owns the app's only `requestAnimationFrame` loop for scroll. Everything
 * that reacts to scroll subscribes to `ScrollPort` instead of starting a loop or
 * a listener of its own.
 */
export function initSmoothScroll(destroyRef: DestroyRef, port: ScrollPort): void {
  if (prefersReducedMotion()) {
    port.useNative(destroyRef);
    return;
  }

  const lenis = new Lenis({ duration: 1.05 });
  port.adopt(lenis, destroyRef);
  let frame = 0;

  const raf = (time: number) => {
    lenis.raf(time);
    frame = requestAnimationFrame(raf);
  };
  frame = requestAnimationFrame(raf);

  destroyRef.onDestroy(() => {
    cancelAnimationFrame(frame);
    port.release();
    lenis.destroy();
  });
}
