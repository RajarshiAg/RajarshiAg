import { Service } from '@angular/core';
import type Lenis from 'lenis';

/**
 * The one way the app moves the page.
 *
 * While smooth scrolling is running, Lenis owns the scroll position: a bare
 * `scrollBy` moves the document out from under its internal target, and the next
 * wheel event snaps back to where Lenis still thinks it was. So a correction has
 * to go through whichever mechanism is actually in charge.
 */
@Service()
export class ScrollPort {
  private lenis: Lenis | null = null;

  /** Called by the smooth-scroll setup when, and only when, Lenis is running. */
  adopt(lenis: Lenis): void {
    this.lenis = lenis;
  }

  release(): void {
    this.lenis = null;
  }

  /**
   * Bring `element` to the top of the viewport through whatever owns the scroll.
   *
   * With Lenis running that is a smooth glide. Without it the jump is instant —
   * and "without it" is exactly the reduced-motion case, because
   * `initSmoothScroll` never constructs Lenis then. Motion follows the reader's
   * preference here without this method having to ask a second time, and
   * `scrollIntoView` is left on its default behaviour so the global
   * `scroll-behavior: auto !important` reset still governs. Passing
   * `behavior: 'smooth'` would override that reset and animate anyway.
   */
  to(element: HTMLElement): void {
    if (this.lenis === null) {
      element.scrollIntoView({ block: 'start' });
      return;
    }
    this.lenis.scrollTo(element);
  }

  /**
   * Shift the page by `delta` pixels without disturbing a scroll in flight —
   * the correction is applied to Lenis's target, so momentum is preserved.
   */
  by(delta: number): void {
    if (this.lenis === null) {
      scrollBy(0, delta);
      return;
    }
    this.lenis.scrollTo(this.lenis.targetScroll + delta, { immediate: true });
  }
}
