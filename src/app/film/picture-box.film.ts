import type { PictureBox } from '../interfaces';
import { SCENE_PICTURES } from './scenes.film';

/** Stages narrower than this are phones. */
export const PHONE_BREAKPOINT = 810;
/** Desktop stages narrower than this keep picture and labels out of the text column. */
export const SLIM_BREAKPOINT = 1200;
/** On phones, chapter text needs about this much room at the bottom. */
const CHAPTER_TEXT_HEIGHT = 480;

/** Scenes whose chapter text sits under the picture on phones. */
const isPhoneChapter = (scene: number): boolean =>
  scene > 5 && scene !== 13 && scene !== 14 && scene < 21;

function phoneChapterBox(width: number, height: number): PictureBox {
  const room = Math.max(120, height - CHAPTER_TEXT_HEIGHT);
  return {
    centreX: width * 0.5,
    centreY: Math.min(height * 0.235, room * 0.545),
    scale: Math.min(width * 0.4, height * 0.17, room * 0.45),
  };
}

function phoneBox(side: number, width: number, height: number): PictureBox {
  return {
    centreX: width * 0.5,
    centreY: side ? height * 0.235 : height * 0.5,
    scale: side ? Math.min(width * 0.4, height * 0.17) : width * 0.5,
  };
}

function desktopBox(side: number, width: number, height: number): PictureBox {
  const slim = width < SLIM_BREAKPOINT;
  const sideScale = Math.min(width * (slim ? 0.17 : 0.225), height * 0.385);
  return {
    centreX: width * (0.5 + side * (slim ? 0.255 : 0.225)),
    centreY: height * 0.5,
    scale: side ? sideScale : Math.min(width * 0.27, height * 0.5),
  };
}

/** Where a scene's picture stands on a stage of the given size. */
export function pictureBox(scene: number, width: number, height: number): PictureBox {
  const { side } = SCENE_PICTURES[scene];
  if (width < PHONE_BREAKPOINT && isPhoneChapter(scene)) return phoneChapterBox(width, height);
  if (width < PHONE_BREAKPOINT) return phoneBox(side, width, height);
  return desktopBox(side, width, height);
}
