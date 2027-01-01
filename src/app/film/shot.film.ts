import type { ScenePicture, Shot } from '../interfaces';

/** How many screens of scroll the change from one scene to the next takes. */
export const FADE = 0.45;
const USUAL_SPAN = 1.4;
/** The pose of a scene that holds still. */
export const STILL_PROGRESS = 0.7;

/**
 * Which two pictures are on stage, and how far the grains are between them. The
 * change is split evenly over the end of one scene and the start of the next.
 */
export function shotAt(
  scene: number,
  progress: number,
  span: number,
  pictures: readonly ScenePicture[],
): Shot {
  const lastScene = pictures.length - 1;
  const paced = (of: number, played: number): number => played * (pictures[of].pace ?? 1);
  const fade = FADE / (span || USUAL_SPAN);
  let from = scene;
  let to = scene;
  let travel = 0;
  if (progress > 1 - fade && scene < lastScene) {
    to = scene + 1;
    travel = ((progress - 1 + fade) / fade) * 0.5;
  } else if (progress < fade && scene > 0) {
    from = scene - 1;
    travel = 0.5 + (progress / fade) * 0.5;
  }
  return {
    from,
    to,
    travel,
    fromProgress: paced(from, from === scene ? progress : 1),
    toProgress: paced(to, to === scene ? progress : 0),
  };
}

/** One scene holding one pose, for a reader who asked for less movement. */
export function stillShot(scene: number): Shot {
  return {
    from: scene,
    to: scene,
    travel: 0,
    fromProgress: STILL_PROGRESS,
    toProgress: STILL_PROGRESS,
  };
}
