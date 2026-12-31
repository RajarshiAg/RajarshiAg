// Once per load, at the top of the page: grains fly in from near and far and
// build the portrait from the shoulders up. Works on the finished frame, so it
// costs nothing once it is over.

import { clamp, smoothstep } from './math.film';
import { MIN_BRIGHTNESS } from './ramp.film';

export const OPENING_MS = 1800;
/** How fast scrolling ends the opening. */
export const OPENING_CUT_MS = 260;

/**
 * Moves the finished frame back to where it is in the opening. progress runs
 * 0..1 over the opening, keep 1..0 as scrolling blends it out.
 */
export function applyOpening(
  data: Float32Array,
  width: number,
  height: number,
  progress: number,
  keep: number,
): void {
  const fadeIn = smoothstep(0, 0.1, progress);
  for (let i = 0; i < data.length; i += 4) {
    const brightness = data[i + 3];
    if (brightness < MIN_BRIGHTNESS) continue;
    const index = i / 4;
    const h1 = (index * 0.61803399) % 1;
    const h2 = (index * 0.75487767) % 1;
    const x = data[i];
    const y = data[i + 1];
    const arrived = clamp(
      (progress - (1 - y / height) * 0.3 - (x / width) * 0.12 - h1 * 0.16) / 0.42,
    );
    if (arrived >= 1) continue;
    const away = (1 - arrived) ** 3 * keep;
    // Half start close to the lens, half start deep behind the picture.
    const near = h2 > 0.5;
    const depth = near ? 0.7 + h1 * 1.5 : -0.35 - h1 * 0.5;
    const zoom = 1 + depth * away;
    const swirl = (0.5 + h2 * 0.7) * away;
    const offsetX = (x - width / 2) * zoom;
    const offsetY = (y - height / 2) * zoom;
    const cos = Math.cos(swirl);
    const sin = Math.sin(swirl);
    data[i] = width / 2 + offsetX * cos - offsetY * sin;
    data[i + 1] = height / 2 + offsetX * sin + offsetY * cos;
    data[i + 2] *= 1 + (near ? 1.1 : -0.55) * away;
    const glint = Math.max(0, 1 - Math.abs(arrived - 0.72) / 0.28) ** 2 * 0.42;
    data[i + 3] =
      brightness * (1 - (1 - fadeIn * (0.36 + 0.64 * smoothstep(0, 0.6, arrived))) * keep) +
      glint * keep;
  }
}
