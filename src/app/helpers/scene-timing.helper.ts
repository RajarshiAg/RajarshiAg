import type { SceneTiming } from '../interfaces';

/** A scene's whole scroll length, in screens. */
export function sceneSpan({ play, holds }: SceneTiming): number {
  return holds.reduce((sum, { screens }) => sum + screens, play);
}

/** The text's own progress at a point in the scene. It stops during each hold. */
export function textProgress(progress: number, timing: SceneTiming): number {
  let played = progress * sceneSpan(timing);
  for (const { at, screens } of timing.holds) {
    const start = at * timing.play;
    if (played <= start) break;
    played = Math.max(start, played - screens);
  }
  return Math.min(1, played / timing.play);
}
