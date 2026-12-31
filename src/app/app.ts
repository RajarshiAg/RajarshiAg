import { Component, DestroyRef, afterNextRender, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { initSmoothScroll } from './helpers/smooth-scroll.helper';
import { ScrollPort } from './services/scroll-port.service';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  constructor() {
    const destroyRef = inject(DestroyRef);
    const scroll = inject(ScrollPort);

    // The root scroll container is the document, so the one Lenis instance and
    // its one rAF loop belong to the root component — not to a page that a
    // route change could swap out from under the scroll position.
    // The new page at /next scrolls natively. This goes when it becomes the home page (#18).
    afterNextRender(() => {
      if (location.pathname !== '/next') initSmoothScroll(destroyRef, scroll);
    });
  }
}
