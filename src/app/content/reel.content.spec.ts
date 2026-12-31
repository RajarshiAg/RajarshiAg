import { EPISODES } from './reel.content';
import { HERO_FIGURES, IMPACT } from './impact.content';
import { ABOUT } from './about.content';
import type { Metric } from '../interfaces';

const ALL: Metric[] = [
  ...EPISODES.flatMap((e) => e.metrics),
  ...ABOUT.flatMap((e) => e.metrics),
  ...HERO_FIGURES,
  ...IMPACT,
];

describe('published figures', () => {
  it('every figure states its condition', () => {
    const bare = ALL.filter((m) => !m.condition.trim());
    expect(bare.map((m) => m.label)).toEqual([]);
  });

  it('every time-saving figure says the AI processing is excluded', () => {
    // Scoped to tiles that actually publish a quantity. A tile whose whole point
    // is that nothing was measured has no scope to state, and BRIEF.md §5 asks
    // for exactly such a tile where no honest baseline exists.
    const publishesAQuantity = (m: Metric) => /\d/.test(m.after);
    const timing = ALL.filter(
      (m) =>
        publishesAQuantity(m) && /min|hour|time|faster/i.test(m.label + m.after + (m.suffix ?? '')),
    );

    expect(timing.length).toBeGreaterThan(0);
    for (const m of timing) {
      expect(m.condition).toMatch(/human|AI processing excluded/i);
    }
  });

  it('publishes the headcount change without its reasons', () => {
    const headcount = IMPACT.find((m) => /headcount/i.test(m.label));
    expect(headcount).toBeDefined();
    expect(headcount!.condition).toBe(
      'While coverage went from UK/DACH and US to NA, EMEA and APAC.',
    );
  });

  it('publishes the ~90%-faster figure once, on one pipeline only', () => {
    // PRODUCT.md records it a single time. The reel splits extraction across two
    // episodes, so the risk is duplicating it into both. Episode 02's ~90% is a
    // different figure — authorship of the CMS — and is deliberately not caught.
    const carrying = EPISODES.filter((e) =>
      e.metrics.some((m) => /90%/.test(m.after) && /faster/i.test(m.suffix ?? '')),
    );
    expect(carrying.map((e) => e.id)).toEqual(['auction-extraction']);
  });

  it('says plainly that financial extraction has no figure of its own yet', () => {
    const financial = EPISODES.find((e) => e.id === 'financial-extraction')!;
    const gap = financial.metrics.find((m) => /not measured|no baseline|not yet/i.test(m.after));

    expect(gap).toBeDefined();
    expect(gap!.before).toBeNull();
    expect(gap!.condition).toMatch(/separate|its own/i);
  });

  it("never writes 'options' for the auctions module", () => {
    expect(JSON.stringify(EPISODES)).not.toMatch(/\boptions\b/i);
  });
});
