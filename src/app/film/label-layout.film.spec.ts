import type { LabelSpot } from '../interfaces/label-spot.interface';
import { bigLabelSize, labelOpacity, layoutLabels } from './label-layout.film';

const room = { left: 12, right: 388, top: 12, bottom: 500 };
const size = { width: 50, height: 20 };
const box = { centreX: 200, centreY: 300, scale: 100 };

describe('layoutLabels', () => {
  it('keeps labels inside the stage', () => {
    const out: LabelSpot[] = [];
    const labels = [
      { text: 'left', x: -9, y: -9 },
      { text: 'right', x: 9, y: 1 },
    ];
    layoutLabels(labels, box, [size, size], room, out);
    expect(out).toEqual([
      { x: 12, y: 22 },
      { x: 338, y: 400 },
    ]);
  });

  it('keeps labels above the text', () => {
    const out: LabelSpot[] = [];
    layoutLabels([{ text: 'low', x: 0, y: 9 }], box, [size], room, out);
    expect(out[0].y).toBe(490);
  });

  it('spreads touching labels about their middle', () => {
    const out: LabelSpot[] = [];
    const labels = [
      { text: 'one', x: 0, y: 0 },
      { text: 'two', x: 0, y: 0.1 },
    ];
    layoutLabels(labels, box, [size, size], room, out);
    expect(out[0].y).toBeCloseTo(294);
    expect(out[1].y).toBeCloseTo(316);
  });

  it('honours alignment and shows at most three', () => {
    const out: LabelSpot[] = [];
    const label = { text: 'a', x: 0, y: 0, align: 'right' as const };
    layoutLabels([label, label, label, label], box, [size, size, size, size], room, out);
    expect(out.length).toBe(3);
    expect(out[0].x).toBe(150);
  });
});

describe('bigLabelSize', () => {
  it('follows the picture between its limits', () => {
    expect(bigLabelSize({ ...box, scale: 50 })).toBe(14);
    expect(bigLabelSize({ ...box, scale: 200 })).toBeCloseTo(29);
    expect(bigLabelSize({ ...box, scale: 900 })).toBe(40);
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
