import type { Keyframes } from '../interfaces';
import type { TextMotion } from '../types/text-motion';

/** When each kind of text enters and leaves, in scene progress. */
export const TEXT_MOTION: Readonly<Record<TextMotion, Keyframes>> = {
  column: { stops: [0, 0.03, 0.86, 0.95], opacity: [0, 1, 1, 0], y: [0, 0, 0, -70] },
  heroName: { stops: [0, 0.35, 0.75], opacity: [1, 1, 0], y: [0, 0, -90] },
  heroText: { stops: [0, 0.2, 0.5], opacity: [1, 1, 0], y: [0, 0, -30] },
  role: { stops: [0.08, 0.16], opacity: [0, 1], y: [24, 0] },
  evidence: { stops: [0.5, 0.62], opacity: [0, 1], y: [36, 0] },
  // Beats stay on the page. The one being read is at full strength.
  beat1: { stops: [0.27, 0.34, 0.45, 0.5], opacity: [0, 1, 1, 0.58], y: [36, 0, 0, 0] },
  beat2: { stops: [0.43, 0.5, 0.61, 0.66], opacity: [0, 1, 1, 0.58], y: [36, 0, 0, 0] },
  lastOfTwo: { stops: [0.43, 0.5], opacity: [0, 1], y: [36, 0] },
  beat3: { stops: [0.59, 0.66], opacity: [0, 1], y: [36, 0] },
  figures: { stops: [0.68, 0.76], opacity: [0, 1], y: [30, 0] },
  finale: { stops: [0.3, 0.62], opacity: [0, 1], y: [60, 0] },
};
