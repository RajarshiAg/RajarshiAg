import { __decorate } from "tslib";
import { Service } from '@angular/core';
/**
 * The one way the app moves the page.
 *
 * While smooth scrolling is running, Lenis owns the scroll position: a bare
 * `scrollBy` moves the document out from under its internal target, and the next
 * wheel event snaps back to where Lenis still thinks it was. So a correction has
 * to go through whichever mechanism is actually in charge.
 */
let ScrollPort = class ScrollPort {
    lenis = null;
    /** Called by the smooth-scroll setup when, and only when, Lenis is running. */
    adopt(lenis) {
        this.lenis = lenis;
    }
    release() {
        this.lenis = null;
    }
    /**
     * Shift the page by `delta` pixels without disturbing a scroll in flight —
     * the correction is applied to Lenis's target, so momentum is preserved.
     */
    by(delta) {
        if (this.lenis === null) {
            scrollBy(0, delta);
            return;
        }
        this.lenis.scrollTo(this.lenis.targetScroll + delta, { immediate: true });
    }
};
ScrollPort = __decorate([
    Service()
], ScrollPort);
export { ScrollPort };
