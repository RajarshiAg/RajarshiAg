import { Component, DestroyRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { PointerTracker } from '../../services/pointer-tracker.service';
import { SectionTracker } from '../../services/section-tracker.service';

/**
 * Fixed Viewport HUD (BRIEF.md §6, R2, R6, R7, W4).
 * Shows scroll depth (SCRL), live cursor coordinates (CRSR), and active section name.
 */
@Component({
  selector: 'app-hud',
  templateUrl: './hud.component.html',
  styleUrl: './hud.component.scss',
})
export class Hud {
  private readonly pointer = inject(PointerTracker);
  private readonly sectionTracker = inject(SectionTracker);

  readonly scroll = signal(0);
  readonly cursorX = this.pointer.x;
  readonly cursorY = this.pointer.y;
  readonly isFinePointer = this.pointer.isFine;

  readonly sectionNumber = computed(() => this.sectionTracker.current().number);
  readonly sectionName = computed(() => this.sectionTracker.current().name);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      this.pointer.init(destroyRef);

      let queued = false;
      const measure = () => {
        queued = false;
        const max = document.documentElement.scrollHeight - innerHeight;
        this.scroll.set(max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0);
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
    });
  }
}
