import { FACES } from './palette';
import { contrastRatio } from './contrast';
/** The five rules of Docs/design/PALETTE.md, held on both faces. */
describe('palette contrast', () => {
    for (const name of ['light', 'dark']) {
        const face = FACES[name];
        describe(name, () => {
            it('accent carries text on the ground', () => {
                expect(contrastRatio(face.accent, face.ground)).toBeGreaterThanOrEqual(4.5);
            });
            it('accent carries text on the surface', () => {
                expect(contrastRatio(face.accent, face.surface)).toBeGreaterThanOrEqual(4.5);
            });
            it('ink carries body text', () => {
                expect(contrastRatio(face.fg, face.ground)).toBeGreaterThanOrEqual(4.5);
            });
            it('dim ink still carries body text', () => {
                expect(contrastRatio(face.fgDim, face.ground)).toBeGreaterThanOrEqual(4.5);
            });
            it('edge clears the non-text floor (SC 1.4.11)', () => {
                expect(contrastRatio(face.edge, face.ground)).toBeGreaterThanOrEqual(3);
            });
        });
    }
});
