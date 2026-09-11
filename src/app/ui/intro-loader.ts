import {
  Component,
  DestroyRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { prefersReducedMotion } from '../motion/reduced-motion';

/**
 * Introductory Loader (W14).
 * - Branded entry sequence inspired by Parallel Universe / Obermann.
 * - Shows once per session (sessionStorage).
 * - Bypassed completely under prefers-reduced-motion.
 * - Non-blocking: never gates rendered DOM, fades out within 800ms.
 * - aria-hidden="true" and pointer-events: none so it never interferes with accessibility.
 */
@Component({
  selector: 'app-intro-loader',
  templateUrl: './intro-loader.html',
  styleUrl: './intro-loader.scss',
  host: {
    '[attr.data-active]': 'active()',
    '[attr.data-dismissed]': 'dismissed()',
    'aria-hidden': 'true',
  },
})
export class IntroLoader {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly active = signal(false);
  readonly dismissed = signal(true);
  readonly percent = signal(0);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (!this.isBrowser || prefersReducedMotion()) {
        return;
      }

      try {
        if (sessionStorage.getItem('ra_loader_seen') === '1') {
          return;
        }
        sessionStorage.setItem('ra_loader_seen', '1');
      } catch {
        return;
      }

      this.active.set(true);
      this.dismissed.set(false);

      const startTime = performance.now();
      const duration = 600;

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        this.percent.set(Math.round(progress * 100));

        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setTimeout(() => {
            this.active.set(false);
            setTimeout(() => this.dismissed.set(true), 300);
          }, 80);
        }
      };

      let rafId = requestAnimationFrame(step);

      destroyRef.onDestroy(() => {
        cancelAnimationFrame(rafId);
      });
    });
  }
}
