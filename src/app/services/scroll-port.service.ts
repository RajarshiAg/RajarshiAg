import { DestroyRef, PLATFORM_ID, Service, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type Lenis from 'lenis';

/**
 * The one way the app moves the page, and the one place it learns the page has
 * moved.
 *
 * While smooth scrolling is running, Lenis owns the scroll position: a bare
 * `scrollBy` moves the document out from under its internal target, and the next
 * wheel event snaps back to where Lenis still thinks it was. So a correction has
 * to go through whichever mechanism is actually in charge.
 *
 * The same argument applies to *reading*. `window.scrollY` is the native offset;
 * `lenis.scroll` is the interpolated one Lenis is animating towards it. A
 * subscriber reading `scrollY` from its own `scroll` listener samples a value
 * from a different clock than the one driving the page, and the two disagree for
 * a frame around every correction — that disagreement is visible as jitter. So
 * `y` and `progress` are published from Lenis's own numbers, every subscriber
 * reads them, and there is exactly one listener behind them.
 */
@Service()
export class ScrollPort {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private lenis: Lenis | null = null;

  /** Current scroll offset in px — Lenis's animated value while it runs. */
  readonly y = signal(0);

  /** `y` as a 0..1 fraction of the scrollable range. 0 when nothing scrolls. */
  readonly progress = signal(0);

  /**
   * Called by the smooth-scroll setup when, and only when, Lenis is running.
   * Lenis emits `scroll` on every frame it moves *and* on resize (its own
   * `ResizeObserver` calls `resize()`, which re-emits), so this one subscription
   * covers both without a `resize` listener of its own.
   */
  adopt(lenis: Lenis, destroyRef: DestroyRef): void {
    this.lenis = lenis;

    const onScroll = () => this.publish(lenis.scroll, lenis.limit);
    lenis.on('scroll', onScroll);
    onScroll();

    destroyRef.onDestroy(() => lenis.off('scroll', onScroll));
  }

  release(): void {
    this.lenis = null;
  }

  /**
   * Publish from the native offset instead. This is the reduced-motion path,
   * where `initSmoothScroll` never constructs Lenis — and it is the only native
   * `scroll` listener in the app.
   */
  useNative(destroyRef: DestroyRef): void {
    if (!this.isBrowser) return;

    let queued = false;
    const measure = () => {
      queued = false;
      this.publish(scrollY, document.documentElement.scrollHeight - innerHeight);
    };
    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(measure);
    };

    measure();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll, { passive: true });

    destroyRef.onDestroy(() => {
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
    });
  }

  private publish(y: number, limit: number): void {
    this.y.set(y);
    // Lenis's own `progress` reports 1 for an unscrollable page. 0 is the
    // truthful reading for "nowhere to scroll", and what the HUD showed before.
    this.progress.set(limit > 0 ? Math.min(1, Math.max(0, y / limit)) : 0);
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
   *
   * Both paths stop short by the element's `scroll-margin-top`, which is how a
   * target clears the fixed top nav and the section rule. Both honour it
   * natively — Lenis reads it from the target itself — so it must not be passed
   * again as an offset: that stopped every glide a full margin short.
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
