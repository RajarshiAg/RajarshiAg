import { Component, DestroyRef, afterNextRender, computed, inject } from '@angular/core';
import { PointerTracker } from '../../services/pointer-tracker.service';
import { ScrollPort } from '../../services/scroll-port.service';
import { SectionTracker } from '../../services/section-tracker.service';

/**
 * Fixed Viewport HUD (BRIEF.md §6, R2, R6, R7, W4).
 * Shows scroll depth (SCRL), live cursor coordinates (CRSR), and active section name.
 *
 * SCRL is read straight off `ScrollPort`. It used to be measured here from
 * `scrollY` behind a second `scroll` listener, which sampled the native offset
 * on a frame where Lenis had already moved the page somewhere else.
 */
@Component({
  selector: 'app-hud',
  templateUrl: './hud.component.html',
  styleUrl: './hud.component.scss',
})
export class Hud {
  private readonly pointer = inject(PointerTracker);
  private readonly sectionTracker = inject(SectionTracker);

  readonly scroll = inject(ScrollPort).progress;
  readonly cursorX = this.pointer.x;
  readonly cursorY = this.pointer.y;
  readonly isFinePointer = this.pointer.isFine;

  readonly sectionNumber = computed(() => this.sectionTracker.current().number);
  readonly sectionName = computed(() => this.sectionTracker.current().name);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => this.pointer.init(destroyRef));
  }
}
