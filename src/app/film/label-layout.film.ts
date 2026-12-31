import type { LabelSpot } from '../interfaces/label-spot.interface';
import type { PictureBox } from '../interfaces/picture-box.interface';
import type { PictureLabel } from '../interfaces/picture-label.interface';
import { clamp, smoothstep } from './math.film';

const MAX_LABELS = 3;
const EDGE = 6;
const MIN_Y = 10;
/** Vertical room two overlapping labels need. */
const LINE_GAP = 20;
/** Labels closer than this are meant to share a line. */
const SAME_LINE = 4;

function labelLeft(label: PictureLabel, box: PictureBox, width: number): number {
  const shift = label.align === 'center' ? width / 2 : label.align === 'right' ? width : 0;
  return box.centreX + label.x * box.scale - shift;
}

/** Small screens: stacked labels that would touch are spread about their middle. */
function spreadApart(spots: LabelSpot[], widths: readonly number[]): void {
  let spread = 1;
  for (let i = 1; i < spots.length; i++) {
    const above = spots[i - 1];
    const below = spots[i];
    const gap = Math.abs(below.y - above.y);
    const overlaps = above.x < below.x + widths[i] && below.x < above.x + widths[i - 1];
    if (gap > SAME_LINE && gap < LINE_GAP && overlaps) spread = Math.max(spread, LINE_GAP / gap);
  }
  const middle = spots.reduce((sum, spot) => sum + spot.y, 0) / (spots.length || 1);
  for (const spot of spots) spot.y = Math.max(MIN_Y, middle + (spot.y - middle) * spread);
}

/** Fills out with one spot per shown label; widths are the labels' measured widths. */
export function layoutLabels(
  labels: readonly PictureLabel[],
  box: PictureBox,
  widths: readonly number[],
  stageWidth: number,
  out: LabelSpot[],
): void {
  out.length = Math.min(labels.length, MAX_LABELS);
  for (let i = 0; i < out.length; i++) {
    const limit = Math.max(EDGE, stageWidth - widths[i] - EDGE);
    out[i] = {
      x: clamp(labelLeft(labels[i], box, widths[i]), EDGE, limit),
      y: box.centreY + labels[i].y * box.scale,
    };
  }
  spreadApart(out, widths);
}

/** A label fades in at its own moment and out as the scene ends. */
export function labelOpacity(label: PictureLabel, progress: number): number {
  const from = label.from ?? 0.1;
  return smoothstep(from, from + 0.08, progress) * smoothstep(1, 0.88, progress);
}
