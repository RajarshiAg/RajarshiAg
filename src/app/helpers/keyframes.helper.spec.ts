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
});
