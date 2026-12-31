import type { SceneTiming } from '../interfaces';
import type { SceneKind } from '../types/scene-kind';

/** All of a scene's text is up here, and none of it has begun to leave. */
const ALL_UP = 0.5;
/** Scroll over which a scene's text comes and goes. */
const PLAY = 0.9;

/** Pace of each kind of scene. More text gets a longer hold. */
export const SCENE_TIMING: Readonly<Record<SceneKind, SceneTiming>> = {
  hero: { play: 1, holds: [{ at: 0, screens: 0.15 }] },
  belief: { play: PLAY, holds: [{ at: ALL_UP, screens: 0.8 }] },
  title: { play: PLAY, holds: [{ at: ALL_UP, screens: 0.2 }] },
  episode: { play: PLAY, holds: [{ at: ALL_UP, screens: 1.7 }] },
  proof: { play: PLAY, holds: [{ at: ALL_UP, screens: 0.9 }] },
  about: { play: PLAY, holds: [{ at: ALL_UP, screens: 1.5 }] },
  contact: { play: 0.8, holds: [] },
};
