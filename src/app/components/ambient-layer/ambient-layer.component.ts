import { Component, PLATFORM_ID, computed, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PointerTracker } from '../../services/pointer-tracker.service';
import { prefersReducedMotion } from '../../helpers/reduced-motion.helper';

/**
 * Ambient background layer providing abstract minimal depth and cursor reactivity (W11, W12, W15).
 * - Fixed full-viewport plane behind content.
 * - Dual blurred radial gradient meshes driven subtly by PointerTracker rAF loop.
 * - Precision hairline grid with perspective 3D tilt.
 * - SVG feTurbulence grain texture.
 * - Zero WebGL, WCAG contrast safe, fully defeated under prefers-reduced-motion.
 */
@Component({
  selector: 'app-ambient-layer',
  templateUrl: './ambient-layer.component.html',
  styleUrl: './ambient-layer.component.scss',
})
export class AmbientLayer {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly tracker = inject(PointerTracker);

  readonly cursorAuraTransform = computed(() => {
    if (!this.isBrowser || prefersReducedMotion() || !this.tracker.isFine()) return 'none';
    return `translate3d(${this.tracker.x()}px, ${this.tracker.y()}px, 0)`;
  });

  readonly mesh1Transform = computed(() => {
    if (!this.isBrowser || prefersReducedMotion() || !this.tracker.isFine()) return 'none';
    const dx = Math.round((this.tracker.nx() - 0.5) * 80);
    const dy = Math.round((this.tracker.ny() - 0.5) * 80);
    return `translate3d(${dx}px, ${dy}px, 0)`;
  });

  readonly mesh2Transform = computed(() => {
    if (!this.isBrowser || prefersReducedMotion() || !this.tracker.isFine()) return 'none';
    const dx = Math.round((0.5 - this.tracker.nx()) * 60);
    const dy = Math.round((0.5 - this.tracker.ny()) * 60);
    return `translate3d(${dx}px, ${dy}px, 0)`;
  });

  readonly gridTransform = computed(() => {
    if (!this.isBrowser || prefersReducedMotion() || !this.tracker.isFine()) return 'none';
    const rotX = ((this.tracker.ny() - 0.5) * -4).toFixed(2);
    const rotY = ((this.tracker.nx() - 0.5) * 4).toFixed(2);
    const dx = Math.round((this.tracker.nx() - 0.5) * 20);
    const dy = Math.round((this.tracker.ny() - 0.5) * 20);
    return `perspective(1200px) rotateX(${rotX}deg) rotateY(${rotY}deg) translate3d(${dx}px, ${dy}px, 0)`;
  });
}
