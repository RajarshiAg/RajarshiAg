import type { DestroyRef } from '@angular/core';

/**
 * Keep a root custom property equal to `element`'s rendered height, so CSS that
 * has to clear a fixed bar (the top nav, the footer HUD) reads the real number
 * however the bar's contents wrapped. The stylesheet's value stays the
 * first-paint estimate and comes back when this is torn down.
 *
 * Browser-only; call from `afterNextRender`.
 */
export function publishHeight(
  element: HTMLElement,
  property: string,
  destroyRef: DestroyRef,
): void {
  if (typeof ResizeObserver === 'undefined') return;
  const root = element.ownerDocument.documentElement;
  const observer = new ResizeObserver(() =>
    root.style.setProperty(property, `${element.offsetHeight}px`),
  );
  observer.observe(element);
  destroyRef.onDestroy(() => {
    observer.disconnect();
    root.style.removeProperty(property);
  });
}
