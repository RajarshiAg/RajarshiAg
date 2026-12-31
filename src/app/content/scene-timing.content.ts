import type { SceneTiming } from '../interfaces';
import type { SceneKind } from '../types/scene-kind';

/** All of a scene's text is up here, and none of it has begun to leave. */
const ALL_UP = 0.8;

/** Pace of each kind of scene. More text gets a longer hold, and an episode also
 *  stops on each of its first two beats. */
export const SCENE_TIMING: Readonly<Record<SceneKind, SceneTiming>> = {
  hero: { play: 1.2, holds: [{ at: 0, screens: 0.3 }] },
  belief: { play: 1.5, holds: [{ at: ALL_UP, screens: 0.8 }] },
  title: { play: 1.2, holds: [{ at: ALL_UP, screens: 0.3 }] },
  episode: {
    play: 2.1,
    holds: [
      { at: 0.4, screens: 0.3 },
      { at: 0.56, screens: 0.3 },
      { at: ALL_UP, screens: 0.9 },
    ],
  },
  proof: { play: 1.5, holds: [{ at: ALL_UP, screens: 0.9 }] },
  about: { play: 2.1, holds: [{ at: ALL_UP, screens: 1.1 }] },
  contact: { play: 0.9, holds: [] },
};
