import { scrollCorrection } from './scroll-correction';
/**
 * Opening one episode closes another. When the one that closes sits above the
 * reader, the document shrinks and everything below it jumps up. Chrome and
 * Firefox absorb that with scroll anchoring; Safari has none, so the page is
 * corrected by hand.
 *
 * This is the decision half: given where an anchor element sat before the
 * layout change and where it sits after, how far should the page scroll to put
 * it back — or should it not scroll at all.
 */
describe('scrollCorrection', () => {
    it('returns null when the anchor did not move', () => {
        expect(scrollCorrection(240, 240)).toBeNull();
    });
    it('scrolls up by the height the collapse removed', () => {
        // A 300px episode body above the reader collapses: the anchor rides up from
        // 240 to -60, and the page must scroll back by that much to hold it still.
        expect(scrollCorrection(240, -60)).toBe(-300);
    });
    it('scrolls down when the layout change grew the space above the anchor', () => {
        expect(scrollCorrection(-60, 240)).toBe(300);
    });
    it('ignores sub-pixel drift rather than fighting rounding', () => {
        expect(scrollCorrection(240, 239.7)).toBeNull();
        expect(scrollCorrection(240, 240.4)).toBeNull();
    });
    it('corrects a shift of a whole pixel or more', () => {
        expect(scrollCorrection(240, 239)).toBe(-1);
    });
});
