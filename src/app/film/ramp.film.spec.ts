import { MIN_BRIGHTNESS, RAMP, rampColour } from './ramp.film';

describe('ramp', () => {
  it('gives each stop its own colour', () => {
    for (const { at, colour } of RAMP) expect(rampColour(at)).toBe(`rgb(${colour.join(',')})`);
  });

  it('blends between two stops', () => {
    expect(rampColour(0.25)).toBe('rgb(47,34,21)');
  });

  it('holds the end colours outside the ramp', () => {
    expect(rampColour(-1)).toBe('rgb(14,14,14)');
    expect(rampColour(2)).toBe('rgb(237,231,214)');
  });

  it('has rising stops and a positive draw threshold below the second', () => {
    expect(RAMP.every((stop, i) => i === 0 || stop.at > RAMP[i - 1].at)).toBe(true);
    expect(MIN_BRIGHTNESS).toBeGreaterThan(0);
    expect(MIN_BRIGHTNESS).toBeLessThan(RAMP[1].at);
  });
});
