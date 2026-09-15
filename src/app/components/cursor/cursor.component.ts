import { Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { prefersReducedMotion } from '../../helpers/reduced-motion.helper';

/**
 * Lerped pointer follower (BRIEF.md §6, motion 4). `(pointer: fine)` only, never
 * on touch, off under reduced motion, and no WebGL — a transform is enough.
 */
@Component({
  selector: 'app-cursor',
  templateUrl: './cursor.component.html',
  styleUrl: './cursor.component.scss',
  host: { 'aria-hidden': 'true' },
})
export class Cursor {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (
        !matchMedia('(pointer: fine)').matches ||
        prefersReducedMotion()
      ) {
        return;
      }

      const node = this.el.nativeElement;
      node.dataset['on'] = 'true';

      let tx = innerWidth / 2;
      let ty = innerHeight / 2;
      let x = tx;
      let y = ty;
      let frame = 0;

      const move = (e: PointerEvent) => {
        tx = e.clientX;
        ty = e.clientY;
        node.dataset['over'] = e.target instanceof Element && e.target.closest('a,button')
          ? 'true'
          : 'false';
      };

      const tick = () => {
        x += (tx - x) * 0.16;
        y += (ty - y) * 0.16;
        node.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        frame = requestAnimationFrame(tick);
      };

      addEventListener('pointermove', move, { passive: true });
      frame = requestAnimationFrame(tick);

      destroyRef.onDestroy(() => {
        removeEventListener('pointermove', move);
        cancelAnimationFrame(frame);
      });
    });
  }
}
