import type { LabelSpot } from '../interfaces/label-spot.interface';
import { labelOpacity, layoutLabels } from './label-layout.film';

const box = { centreX: 200, centreY: 300, scale: 100 };

describe('layoutLabels', () => {
  it('keeps labels inside the stage', () => {
    const out: LabelSpot[] = [];
    const labels = [
      { text: 'left', x: -9, y: -9 },
      { text: 'right', x: 9, y: 1 },
    ];
    layoutLabels(labels, box, [50, 50], 400, out);
    expect(out).toEqual([
      { x: 6, y: 10 },
      { x: 344, y: 400 },
    ]);
  });

  it('spreads touching labels to 20px about their middle', () => {
    const out: LabelSpot[] = [];
    const labels = [
      { text: 'one', x: 0, y: 0 },
      { text: 'two', x: 0, y: 0.1 },
    ];
    layoutLabels(labels, box, [50, 50], 400, out);
    expect(out[0].y).toBeCloseTo(295);
    expect(out[1].y).toBeCloseTo(315);
  });

  it('honours alignment and shows at most three', () => {
    const out: LabelSpot[] = [];
    const label = { text: 'a', x: 0, y: 0, align: 'right' as const };
    layoutLabels([label, label, label, label], box, [40, 40, 40, 40], 400, out);
    expect(out.length).toBe(3);
    expect(out[0].x).toBe(160);
  });
});

describe('labelOpacity', () => {
  const label = { text: 'a', x: 0, y: 0, from: 0.4 };

  it('is zero before its moment and at the end', () => {
    expect(labelOpacity(label, 0.39)).toBe(0);
    expect(labelOpacity(label, 1)).toBe(0);
  });

  it('is full in between', () => {
    expect(labelOpacity(label, 0.6)).toBe(1);
  });
});
