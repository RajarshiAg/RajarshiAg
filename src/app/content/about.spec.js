import { ABOUT } from './about';
/**
 * Two items PRODUCT.md carries hard constraints on. Both constraints are in the
 * source lines themselves, so both are asserted rather than trusted to review.
 */
describe('§03 further work', () => {
    const entry = (id) => {
        const found = ABOUT.find((e) => e.id === id);
        expect(found, `no entry ${id}`).toBeDefined();
        return found;
    };
    it('labels the AI SDLC workflow a personal project, not ION work', () => {
        // PRODUCT.md: "(personal project, not ION work — must be labelled as such
        // wherever it appears)". A label, on the item — not a footnote.
        expect(entry('ai-sdlc').attribution).toMatch(/personal project/i);
        expect(entry('ai-sdlc').attribution).toMatch(/not ION/i);
    });
    it('keeps the cost figure to the precision it has', () => {
        const cost = entry('ai-sdlc').metrics.find((m) => /60/.test(m.after));
        expect(cost).toBeDefined();
        expect(cost.after + (cost.suffix ?? '')).toMatch(/up to/i);
        expect(cost.condition).toMatch(/measured/i);
    });
    it('publishes no figure for what colleagues did not measure', () => {
        // PRODUCT.md: colleagues "report doing materially more with it but have not
        // measured the effect; that stays anecdotal and unpublished as a number."
        // Not as a number, not as a suffix, and not smuggled into a condition
        // string either — a tile is a published figure however the words are laid out.
        for (const m of ABOUT.flatMap((e) => e.metrics)) {
            expect(m.label + m.after + (m.suffix ?? '') + m.condition).not.toMatch(/colleague|report doing|materially more|adoption/i);
        }
    });
    it('frames Samsung as research, not engineering leadership', () => {
        // PRODUCT.md: "the reports were peers on an internship programme."
        const samsung = entry('samsung-prism');
        const body = samsung.body.map((p) => p.t).join('');
        expect(body).not.toMatch(/direct report|managed|line manage|engineering lead/i);
        // Asserted on the body, not the whole entry: the title contains "Intern"
        // outright, so matching against it would pass no matter what the copy said.
        expect(body).toMatch(/peer/i);
    });
    it('records dates, not durations, and no date at all where PRODUCT.md gives none', () => {
        for (const e of ABOUT) {
            if (e.when === null)
                continue;
            expect(e.when).toMatch(/\d{4}/);
            expect(e.when).not.toMatch(/\b\d+\s*(year|month)s?\b/i);
        }
    });
    it('invents no date for the AI SDLC workflow, because PRODUCT.md gives it none', () => {
        expect(entry('ai-sdlc').when).toBeNull();
    });
    it('states an attribution for every entry, so none can be assumed to be ION work', () => {
        expect(ABOUT.filter((e) => !e.attribution.trim()).map((e) => e.id)).toEqual([]);
    });
});
