import type { Keyframes } from '../interfaces';
import type { TextMotion } from '../types/text-motion';

/** When each kind of text enters and leaves, in the text's own progress. */
export const TEXT_MOTION: Readonly<Record<TextMotion, Keyframes>> = {
  // Up once the grains have built the picture, and away before they leave it.
  column: { stops: [0.2, 0.42, 0.62, 0.78], opacity: [0, 1, 1, 0], y: [28, 0, 0, -50] },
  hero: { stops: [0, 0.12, 0.6], opacity: [1, 1, 0], y: [0, 0, -70] },
  finale: { stops: [0.2, 0.5], opacity: [0, 1], y: [40, 0] },
};
