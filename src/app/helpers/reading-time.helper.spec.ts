import { readingSeconds } from './reading-time.helper';

describe('readingSeconds', () => {
  it('counts every word of a scene but not its kind', () => {
    const scene = {
      kind: 'proof' as const,
      role: 'One two',
      headline: 'Three four five',
      evidence: 'Six seven eight nine ten eleven twelve',
      figures: [{ value: 'a b c', label: 'd e f' }],
    };
    expect(readingSeconds(scene)).toBeCloseTo(3 + 18 / 3.6);
  });
});
