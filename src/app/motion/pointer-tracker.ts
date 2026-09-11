import { DestroyRef, PLATFORM_ID, Service, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Throttled single source of pointer coordinates (W4, W15).
 * One rAF-throttled listener feeds the HUD's CRSR readout, the cursor follower,
 * and the ambient background light field.
 */
@Service()
export class PointerTracker {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly x = signal(0);
  readonly y = signal(0);
  readonly isFine = signal(false);

  private started = false;

  init(destroyRef: DestroyRef): void {
    if (this.started || !this.isBrowser) return;

    if (!matchMedia('(pointer: fine)').matches) {
      return;
    }

    this.isFine.set(true);
    this.started = true;

    let queued = false;
    let clientX = 0;
    let clientY = 0;

    const onMove = (e: PointerEvent) => {
      clientX = e.clientX;
      clientY = e.clientY;
      if (!queued) {
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          this.x.set(Math.round(clientX));
          this.y.set(Math.round(clientY));
        });
      }
    };

    addEventListener('pointermove', onMove, { passive: true });
    destroyRef.onDestroy(() => {
      removeEventListener('pointermove', onMove);
      this.started = false;
    });
  }
}
