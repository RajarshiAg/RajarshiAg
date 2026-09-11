import { __decorate } from "tslib";
import { Service, signal } from '@angular/core';
import { prefersReducedMotion } from './reduced-motion';
/** Where the focus line sits, as a percentage of viewport height. */
const FOCUS_LINE_PCT = 40;
/** How thick the line is. A band, because a zero-height root never intersects. */
const BAND_PCT = 1;
/**
 * Reports which episode currently holds the reader's attention, so the reel can
 * open it (BRIEF.md §6). `null` means no episode does — above the reel, below
 * it, or before the observer has run.
 *
 * Reporting is all this does. Whether the reel acts on the report is the reel's
 * decision, because an explicit choice by the reader has to outrank a scroll.
 */
let EpisodeFocus = class EpisodeFocus {
    index = signal(null);
    /**
     * Watch `elements` and report the one crossing the focus line. Browser-only;
     * call from `afterNextRender`. Does nothing under reduced motion, where the
     * reader has asked the page to stop changing under them.
     */
    watch(elements, destroyRef) {
        if (prefersReducedMotion())
            return;
        const observer = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting)
                    continue;
                const index = elements.indexOf(entry.target);
                if (index !== -1)
                    this.index.set(index);
            }
        }, { rootMargin: `-${FOCUS_LINE_PCT}% 0px -${100 - FOCUS_LINE_PCT - BAND_PCT}% 0px` });
        for (const element of elements)
            observer.observe(element);
        destroyRef.onDestroy(() => observer.disconnect());
    }
};
EpisodeFocus = __decorate([
    Service()
], EpisodeFocus);
export { EpisodeFocus };
