import type { RampStop } from '../interfaces/ramp-stop.interface';
import { clamp } from './math.film';

/** Grains dimmer than this are not drawn. */
export const MIN_BRIGHTNESS = 0.07;

export const RAMP: readonly RampStop[] = [
  { at: 0, colour: [14, 14, 14] },
  { at: 0.15, colour: [32, 24, 15] },
  { at: 0.35, colour: [66, 48, 29] },
  { at: 0.6, colour: [116, 83, 48] },
  { at: 0.8, colour: [164, 121, 74] },
  { at: 0.96, colour: [208, 161, 98] },
  { at: 1.15, colour: [237, 231, 214] },
];

/** The CSS colour of a grain of the given brightness. */
export function rampColour(brightness: number): string {
  let i = 1;
  while (i < RAMP.length - 1 && RAMP[i].at < brightness) i++;
  const from = RAMP[i - 1];
  const to = RAMP[i];
  const t = clamp((brightness - from.at) / (to.at - from.at));
  const channels = from.colour.map((value, k) => Math.round(value + (to.colour[k] - value) * t));
  return `rgb(${channels.join(',')})`;
}
