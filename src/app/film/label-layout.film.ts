import type { LabelRoom } from '../interfaces/label-room.interface';
import type { LabelSize } from '../interfaces/label-size.interface';
import type { LabelSpot } from '../interfaces/label-spot.interface';
import type { PictureBox } from '../interfaces/picture-box.interface';
import type { PictureLabel } from '../interfaces/picture-label.interface';
import { clamp, smoothstep } from './math.film';

const MAX_LABELS = 3;
/** Space kept between two labels that would overlap. */
const LINE_GAP = 2;
/** Labels closer than this are meant to share a line. */
const SAME_LINE = 4;
/** A big label grows with its picture, between these sizes in pixels. */
const BIG_SHARE = 0.145;
const BIG_LEAST = 14;
const BIG_MOST = 40;

/** Font size of a big label, so that it always fits inside its picture. */
export const bigLabelSize = (box: PictureBox): number =>
  clamp(box.scale * BIG_SHARE, BIG_LEAST, BIG_MOST);

function labelLeft(label: PictureLabel, box: PictureBox, width: number): number {
  const shift = label.align === 'center' ? width / 2 : label.align === 'right' ? width : 0;
  return box.centreX + label.x * box.scale - shift;
}

/** Small screens: stacked labels that would touch are spread about their middle. */
function spreadApart(spots: LabelSpot[], sizes: readonly LabelSize[]): void {
  let spread = 1;
  for (let i = 1; i < spots.length; i++) {
    const above = spots[i - 1];
    const below = spots[i];
    const gap = Math.abs(below.y - above.y);
    const needed = (sizes[i].height + sizes[i - 1].height) / 2 + LINE_GAP;
    const overlaps = above.x < below.x + sizes[i].width && below.x < above.x + sizes[i - 1].width;
    if (gap > SAME_LINE && gap < needed && overlaps) spread = Math.max(spread, needed / gap);
  }
  const middle = spots.reduce((sum, spot) => sum + spot.y, 0) / (spots.length || 1);
  for (const spot of spots) spot.y = middle + (spot.y - middle) * spread;
}

/** Keeps a label clear of the top of the stage and of the text below the picture. */
function keepInside(spots: LabelSpot[], sizes: readonly LabelSize[], room: LabelRoom): void {
  spots.forEach((spot, i) => {
    const half = sizes[i].height / 2;
    spot.y = clamp(spot.y, room.top + half, room.bottom - half);
  });
}

/** Fills `out` with one spot per shown label, whole and inside the room. */
export function layoutLabels(
  labels: readonly PictureLabel[],
  box: PictureBox,
  sizes: readonly LabelSize[],
  room: LabelRoom,
  out: LabelSpot[],
): void {
  out.length = Math.min(labels.length, MAX_LABELS);
  for (let i = 0; i < out.length; i++) {
    const limit = Math.max(room.left, room.right - sizes[i].width);
    out[i] = {
      x: clamp(labelLeft(labels[i], box, sizes[i].width), room.left, limit),
      y: box.centreY + labels[i].y * box.scale,
    };
  }
  spreadApart(out, sizes);
  keepInside(out, sizes, room);
}

/** A label fades in at its own moment and out as the scene ends. */
export function labelOpacity(label: PictureLabel, progress: number): number {
  const from = label.from ?? 0.1;
  return smoothstep(from, from + 0.08, progress) * smoothstep(1, 0.88, progress);
}
