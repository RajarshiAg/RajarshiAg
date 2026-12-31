import { clamp, hash, mix, project, smoothstep } from './math.film';

describe('film maths', () => {
  it('holds a value inside its limits', () => {
    expect(clamp(-1)).toBe(0);
    expect(clamp(2)).toBe(1);
    expect(clamp(5, 0, 9)).toBe(5);
  });

  it('eases between two edges and rests outside them', () => {
    expect(smoothstep(2, 4, 1)).toBe(0);
    expect(smoothstep(2, 4, 3)).toBe(0.5);
    expect(smoothstep(2, 4, 9)).toBe(1);
  });

  it('gives the same number for the same pair', () => {
    expect(hash(3, 7)).toBe(hash(3, 7));
    expect(hash(3, 7)).not.toBe(hash(7, 3));
  });

  it('draws nearer points larger and leaves the centre in place', () => {
    const near = { x: 0, y: 0, size: 1, brightness: 1 };
    const far = { ...near };
    project(near, 0, 0, -1, 0, 0);
    project(far, 0, 0, 1, 0, 0);
    expect(near.size).toBeGreaterThan(far.size);
    expect(near.x).toBe(0);
    expect(mix(0, 10, 0.25)).toBe(2.5);
  });
});
