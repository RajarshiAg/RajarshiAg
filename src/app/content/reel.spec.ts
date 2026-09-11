import { EPISODES } from './reel';
import { HERO_FIGURES, IMPACT } from './impact';
import type { Metric } from './types';

const ALL: Metric[] = [...EPISODES.flatMap((e) => e.metrics), ...HERO_FIGURES, ...IMPACT];

describe('published figures', () => {
  it('every figure states its condition', () => {
    const bare = ALL.filter((m) => !m.condition.trim());
    expect(bare.map((m) => m.label)).toEqual([]);
  });

  it('every time-saving figure says the AI processing is excluded', () => {
    const timing = ALL.filter((m) => /min|hour|time|faster/i.test(m.label + m.after + (m.suffix ?? '')));
    expect(timing.length).toBeGreaterThan(0);
    for (const m of timing) {
      expect(m.condition).toMatch(/human|AI processing excluded/i);
    }
  });

  it('publishes the headcount change without its reasons', () => {
    const headcount = IMPACT.find((m) => /headcount/i.test(m.label));
    expect(headcount).toBeDefined();
    expect(headcount!.condition).not.toMatch(/layoff|redundan|maternity|leave|left|resign/i);
  });

  it("never writes 'options' for the auctions module", () => {
    expect(JSON.stringify(EPISODES)).not.toMatch(/\boptions\b/i);
  });
});
