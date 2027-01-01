import { Field } from './field.film';
import golden from './film.golden.json';
import { pictureBox } from './picture-box.film';
import { seededRandom } from './random.film';
import { SCENE_PICTURES } from './scenes.film';

/** Weights each value by its grain, so that grains trading places change the sum. */
const weight = (grain: number): number => 1 + (grain % 7);

describe('pictureBox', () => {
  it('places every scene on every stage size', () => {
    for (const [scene, width, height, centreX, centreY, scale] of golden.boxes) {
      const box = pictureBox(SCENE_PICTURES[scene].side, width, height);
      expect(box.centreX).toBeCloseTo(centreX, 3);
      expect(box.centreY).toBeCloseTo(centreY, 3);
      expect(box.scale).toBeCloseTo(scale, 3);
    }
  });
});

describe('SCENE_PICTURES', () => {
  const seeds = new Map<number, Float32Array>();
  const seedsFor = (count: number): Float32Array => {
    let values = seeds.get(count);
    if (!values) {
      const next = seededRandom(7);
      values = Float32Array.from({ length: count * 4 }, next);
      seeds.set(count, values);
    }
    return values;
  };

  it('draws every picture as recorded', () => {
    for (const [scene, count, progress, ...expected] of golden.pictures) {
      const formation = SCENE_PICTURES[scene].formation;
      const values = seedsFor(count);
      const grain = { x: 0, y: 0, size: 1, brightness: 0 };
      const sums = [0, 0, 0, 0];
      for (let k = 0; k < count; k++) {
        const seed = {
          a: values[k * 4],
          b: values[k * 4 + 1],
          c: values[k * 4 + 2],
          d: values[k * 4 + 3],
        };
        formation?.(k, k / count, seed, progress, grain);
        sums[0] += grain.x * weight(k);
        sums[1] += grain.y * weight(k);
        sums[2] += grain.size * weight(k);
        sums[3] += grain.brightness * weight(k);
      }
      sums.forEach((sum, at) => expect(sum).toBeCloseTo(expected[at], 1));
    }
  });
});

describe('Field', () => {
  it('computes every recorded frame', () => {
    const fields = new Map<string, Field>();
    for (const row of golden.frames) {
      const [width, height, from, fromProgress, to, toProgress, travel] = row;
      const [now, wind, pointerX, pointerY, ...expected] = row.slice(7);
      const size = `${width}x${height}`;
      const field = fields.get(size) ?? new Field(SCENE_PICTURES, width, height, null);
      fields.set(size, field);
      const shot = { from, fromProgress, to, toProgress, travel };
      const pointer = { x: pointerX, y: pointerY, lightX: pointerX, lightY: pointerY };
      field.compute(shot, now, wind, pointer);
      const sums = [0, 0, 0, 0];
      field.data.forEach((value, at) => (sums[at % 4] += value * weight(at >> 2)));
      sums.forEach((sum, at) => expect(sum).toBeCloseTo(expected[at], 0));
    }
  });

  it('never shows an earlier picture on a device that moves the grains in turns', () => {
    const away = { x: -999, y: -999, lightX: -999, lightY: -999 };
    const inTurns = new Field(SCENE_PICTURES, 1200, 800, null);
    const change = (from: number) => ({
      from,
      to: from + 1,
      fromProgress: 0.9,
      toProgress: 0,
      travel: 0.3,
    });
    for (let i = 0; i < 6; i++) inTurns.compute(change(6), i * 16, 0, away, 4);
    inTurns.compute(change(9), 200, 0, away, 4);
    const atOnce = new Field(SCENE_PICTURES, 1200, 800, null);
    atOnce.compute(change(9), 200, 0, away);
    expect(inTurns.data).toEqual(atOnce.data);
  });

  it('draws the landing picture as solid cells in its own four bronzes', () => {
    const field = new Field(SCENE_PICTURES, 1200, 800, null);
    const away = { x: -999, y: -999, lightX: -999, lightY: -999 };
    field.compute({ from: 0, to: 0, fromProgress: 0, toProgress: 0, travel: 0 }, 5200, 0, away);
    const levels = new Set<number>();
    for (let at = 0; at < field.data.length; at += 4) {
      // The fine grains lie unlit until there is a picture to build.
      if (field.data[at + 3] > 0) expect(field.data[at + 2]).toBe(6);
      levels.add(Math.round(field.data[at + 3] * 100) / 100);
    }
    expect([...levels].sort()).toEqual([0, 0.15, 0.35, 0.6, 0.8]);
  });
});
