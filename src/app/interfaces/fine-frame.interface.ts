import type { PicturePose } from './picture-pose.interface';

/** What the fine grains draw in one frame. */
export interface FineFrame {
  readonly from: PicturePose;
  readonly to: PicturePose;
  /** 0..1 on the way between the two. */
  readonly travel: number;
  /** How far the wind of fast scrolling blows the grains, in pixels. */
  readonly sway: number;
}
