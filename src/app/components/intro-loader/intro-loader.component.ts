import {
  Component,
  DestroyRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  output,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { prefersReducedMotion } from '../../helpers/reduced-motion.helper';

/**
 * Introductory Loader (W14 - Rishabh style).
 * - Deliberate, smooth, cinematic entrance sequence.
 * - Displays active from frame 0 so the page never flashes beforehand.
 * - Telemetry progress counter with live phase readouts.
 * - Smooth upward sweep curtain unveil when 100% complete.
 * - Emits `ready` when the curtain begins unveiling, synchronizing hero entrance.
 * - Bypassed under prefers-reduced-motion.
 */
@Component({
  selector: 'app-intro-loader',
  templateUrl: './intro-loader.component.html',
  styleUrl: './intro-loader.component.scss',
  host: {
    '[attr.data-active]': 'active()',
    '[attr.data-dismissed]': 'dismissed()',
    'aria-hidden': 'true',
  },
})
export class IntroLoader {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly active = signal(true);
  readonly dismissed = signal(false);
  readonly percent = signal(0);
  readonly statusText = signal('SYS // INITIALIZING');

  readonly ready = output<void>();

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (!this.isBrowser || prefersReducedMotion()) {
        this.active.set(false);
        this.dismissed.set(true);
        this.ready.emit();
        return;
      }

      const startTime = performance.now();
      const duration = 2200; // Smooth, deliberate 2.2s pacing per owner review

      const updateStatus = (p: number) => {
        if (p < 25) {
          this.statusText.set('SYS // INITIALIZING CORE');
        } else if (p < 55) {
          this.statusText.set('GEO // CALIBRATING FLUID MATRIX');
        } else if (p < 85) {
          this.statusText.set('TLM // SYNCHRONIZING TIMELINE');
        } else if (p < 100) {
          this.statusText.set('STG // COMPOSING VIEWPORT');
        } else {
          this.statusText.set('RENDER // OPERATIONAL');
        }
      };

      const finish = () => {
        if (this.dismissed()) return;
        this.percent.set(100);
        updateStatus(100);
        setTimeout(() => {
          this.ready.emit(); // Triggers hero text reveal
          this.active.set(false); // Triggers curtain upward sweep
          setTimeout(() => this.dismissed.set(true), 850);
        }, 150);
      };

      const step = (now: number) => {
        const elapsed = now - startTime;
        // Ease-out cubic curve for natural decelerating progress
        const linear = Math.min(1, elapsed / duration);
        const progress = 1 - Math.pow(1 - linear, 3);
        const currentPercent = Math.min(100, Math.round(progress * 100));
        this.percent.set(currentPercent);
        updateStatus(currentPercent);

        if (linear < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          finish();
        }
      };

      let rafId = requestAnimationFrame(step);

      // Fast-forward on user interaction if requested
      const onSkip = () => {
        cancelAnimationFrame(rafId);
        finish();
      };
      window.addEventListener('keydown', onSkip, { once: true });
      window.addEventListener('pointerdown', onSkip, { once: true });

      destroyRef.onDestroy(() => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onSkip);
        window.removeEventListener('pointerdown', onSkip);
      });
    });
  }
}
