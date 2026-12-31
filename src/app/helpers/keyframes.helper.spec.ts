import { TEXT_MOTION } from '../content/text-motion.content';
import { interpolate } from './keyframes.helper';

describe('interpolate', () => {
  const stops = [0.2, 0.4, 0.8];
  const values = [0, 10, 30];

  it('gives each value at its stop', () => {
    expect(stops.map((stop) => interpolate(stop, stops, values))).toEqual(values);
  });

  it('draws a straight line between stops', () => {
    expect(interpolate(0.3, stops, values)).toBeCloseTo(5);
    expect(interpolate(0.7, stops, values)).toBeCloseTo(25);
  });

  it('holds the end values outside the stops', () => {
    expect(interpolate(0, stops, values)).toBe(0);
    expect(interpolate(1, stops, values)).toBe(30);
  });
});

describe('TEXT_MOTION', () => {
  it.each(Object.entries(TEXT_MOTION))('%s has matching lists and rising stops', (_, frames) => {
    expect(frames.opacity).toHaveLength(frames.stops.length);
    expect(frames.y).toHaveLength(frames.stops.length);
    frames.stops.slice(1).forEach((stop, i) => expect(stop).toBeGreaterThan(frames.stops[i]));
  });

  // Copied from the prototype's text timing.
  it('keeps the locked design timing', () => {
    // The prototype dims the last of two beats while it is still being read.
    const { lastOfTwo: _, ...designed } = TEXT_MOTION;
    const table = Object.fromEntries(
      Object.entries(designed).map(([name, f]) => [name, [f.stops, f.opacity, f.y]]),
    );

    expect(table).toEqual({
      column: [
        [0, 0.03, 0.86, 0.95],
        [0, 1, 1, 0],
        [0, 0, 0, -70],
      ],
      heroText: [
        [0, 0.2, 0.5],
        [1, 1, 0],
        [0, 0, -30],
      ],
      heroName: [
        [0, 0.35, 0.75],
        [1, 1, 0],
        [0, 0, -90],
      ],
      finale: [
        [0.3, 0.62],
        [0, 1],
        [60, 0],
      ],
      evidence: [
        [0.5, 0.62],
        [0, 1],
        [36, 0],
      ],
      role: [
        [0.08, 0.16],
        [0, 1],
        [24, 0],
      ],
      beat1: [
        [0.27, 0.34, 0.45, 0.5],
        [0, 1, 1, 0.58],
        [36, 0, 0, 0],
      ],
      beat2: [
        [0.43, 0.5, 0.61, 0.66],
        [0, 1, 1, 0.58],
        [36, 0, 0, 0],
      ],
      beat3: [
        [0.59, 0.66],
        [0, 1],
        [36, 0],
      ],
      figures: [
        [0.68, 0.76],
        [0, 1],
        [30, 0],
      ],
    });
  });
});
