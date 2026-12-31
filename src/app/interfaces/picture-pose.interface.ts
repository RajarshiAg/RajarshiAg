import type { PictureBox } from './picture-box.interface';
import type { ScenePicture } from './scene-picture.interface';

/** One picture at one moment, and where it stands. */
export interface PicturePose {
  readonly picture: ScenePicture;
  readonly box: PictureBox;
  /** 0..1 through the picture's own motion. */
  readonly progress: number;
}
