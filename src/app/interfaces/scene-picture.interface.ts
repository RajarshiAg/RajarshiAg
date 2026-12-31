import type { Formation } from '../types/formation';
import type { PictureLabel } from './picture-label.interface';

/** What the grains build behind one scene. A null formation shows the portrait. */
export interface ScenePicture {
  readonly formation: Formation | null;
  /** Which half the picture takes: -1 left, 1 right, 0 the whole stage. */
  readonly side: -1 | 0 | 1;
  /** Chapter name shown in the footer. */
  readonly name: string;
  readonly labels?: readonly PictureLabel[];
  /** Above 1, a picture drawn on a coarse grid gets larger grains, to close its gaps. */
  readonly grain?: number;
  /** Below 1, a picture that ends early plays slower, to keep moving while the text holds. */
  readonly pace?: number;
}
