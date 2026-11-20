import { Component, DestroyRef, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PointerTracker } from '../../services/pointer-tracker.service';
import { prefersReducedMotion } from '../../helpers/reduced-motion.helper';

/**
 * Hero Centerpiece (Rishabh style).
 * - Interactive kinetic telemetry emblem in the Hero section.
 * - Central 3D rotating rings, glowing nodes, and cursor-reactive tilt.
 * - High-craft visual anchor that commands negative space.
 * - 100% defeated under prefers-reduced-motion: reduce.
 */
@Component({
  selector: 'app-hero-centerpiece',
  templateUrl: './hero-centerpiece.component.html',
  styleUrl: './hero-centerpiece.component.scss',
  host: {
    'aria-hidden': 'true',
  },
})
export class HeroCenterpiece {
  private readonly pointer = inject(PointerTracker);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly reducedMotion = signal(
    this.isBrowser && typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? prefersReducedMotion()
      : false,
  );

  // Subtle 3D tilt calculated from cursor position (-8deg to +8deg)
  readonly tiltX = computed(() => {
    if (this.reducedMotion()) return 0;
    const y = this.pointer.y();
    const h = this.isBrowser && typeof window !== 'undefined' ? window.innerHeight : 900;
    const norm = (y / (h || 1)) * 2 - 1;
    return Number((-norm * 8).toFixed(2));
  });

  readonly tiltY = computed(() => {
    if (this.reducedMotion()) return 0;
    const x = this.pointer.x();
    const w = this.isBrowser && typeof window !== 'undefined' ? window.innerWidth : 1440;
    const norm = (x / (w || 1)) * 2 - 1;
    return Number((norm * 8).toFixed(2));
  });

  constructor() {
    if (
      this.isBrowser &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function'
    ) {
      const destroyRef = inject(DestroyRef);
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      const listener = (e: MediaQueryListEvent) => this.reducedMotion.set(e.matches);
      mq.addEventListener?.('change', listener);
      destroyRef.onDestroy(() => mq.removeEventListener?.('change', listener));
    }
  }
}
