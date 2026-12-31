import { DOCUMENT, Service, inject } from '@angular/core';

/** Zoomed in by less than this, the reader brushed the screen with a second finger. */
const SLIGHT = 1.25;
/** The zoom counts as finished once it has not changed for this long. */
const REST_MS = 250;
/** Long enough for the browser to act on the limit before it is lifted. */
const HOLD_MS = 300;

/** Browsers return to the initial zoom only when its value changes, hence the odd number. */
const RESET = 'width=device-width, initial-scale=1.001, maximum-scale=1.001';

/** Undoes a slight, accidental pinch, which would push the fixed picture off the
 *  screen. A deliberate zoom is left alone. */
@Service()
export class SteadyZoom {
  private readonly document = inject(DOCUMENT);

  watch(): () => void {
    const viewport = this.document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    const zoom = visualViewport;
    if (!viewport || !zoom) return () => undefined;
    const usual = viewport.content;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const release = () => {
      if (viewport.content !== usual) viewport.content = usual;
    };
    const settle = () => {
      if (zoom.scale <= 1 || zoom.scale >= SLIGHT) return;
      viewport.content = RESET;
      timer = setTimeout(release, HOLD_MS);
    };
    // The browser cancels the touches of a pinch, so its end shows only as the zoom coming to rest.
    const wait = () => {
      clearTimeout(timer);
      release();
      timer = setTimeout(settle, REST_MS);
    };
    zoom.addEventListener('resize', wait);
    return () => {
      zoom.removeEventListener('resize', wait);
      clearTimeout(timer);
      release();
    };
  }
}
