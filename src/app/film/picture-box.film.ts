import type { PictureBox } from '../interfaces';
import type { LabelRoom } from '../interfaces/label-room.interface';
import { SCENE_PICTURES } from './scenes.film';

/** Stages narrower than this are phones. */
export const PHONE_BREAKPOINT = 810;
/** Desktop stages narrower than this keep picture and labels out of the text column. */
export const SLIM_BREAKPOINT = 1200;
/** Room kept free above a phone's picture and between it and the text. */
const PHONE_TOP = 26;
const PHONE_GAP = 22;
/** How tall a picture and its labels are, in units of its scale. */
const PICTURE_HEIGHT = 2.35;
/** Where text starts on a phone before it is measured, as a share of the stage. */
const USUAL_TEXT_TOP = 0.45;

/** On a phone the picture fills the room above its scene's text. */
function phoneSideBox(width: number, height: number, measured: number): PictureBox {
  const textTop = measured || height * USUAL_TEXT_TOP;
  const room = Math.max(120, textTop - PHONE_TOP - PHONE_GAP);
  return {
    centreX: width * 0.5,
    centreY: PHONE_TOP + room / 2,
    scale: Math.min(width * 0.42, room / PICTURE_HEIGHT),
    textTop,
  };
}

function phoneBox(side: number, width: number, height: number, textTop: number): PictureBox {
  if (side) return phoneSideBox(width, height, textTop);
  return { centreX: width * 0.5, centreY: height * 0.5, scale: width * 0.5 };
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

/** Where a scene's picture stands on a stage of the given size. `textTop` matters on phones. */
export function pictureBox(scene: number, width: number, height: number, textTop = 0): PictureBox {
  const { side } = SCENE_PICTURES[scene];
  if (width < PHONE_BREAKPOINT) return phoneBox(side, width, height, textTop);
  return desktopBox(side, width, height);
}

/** Space kept between a label and the edge of its room. */
const LABEL_EDGE = 12;
/** Where the text column starts or ends, as a share of the stage either side of its middle. */
const COLUMN_EDGE = 0.07;

/** The room a scene's labels may use: the stage, less its text. */
export function labelRoom(scene: number, width: number, height: number, textTop = 0): LabelRoom {
  const { side } = SCENE_PICTURES[scene];
  const phone = width < PHONE_BREAKPOINT;
  const column = width * (0.5 - side * (width < SLIM_BREAKPOINT ? 0 : COLUMN_EDGE));
  return {
    left: !phone && side > 0 ? column + LABEL_EDGE : LABEL_EDGE,
    right: (!phone && side < 0 ? column : width) - LABEL_EDGE,
    top: LABEL_EDGE,
    bottom: phone && side ? textTop || height * USUAL_TEXT_TOP : height - LABEL_EDGE,
  };
}
