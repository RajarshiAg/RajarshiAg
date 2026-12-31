import type { RampStop } from '../interfaces/ramp-stop.interface';
import { clamp } from './math.film';

/** Grains dimmer than this are not drawn. */
export const MIN_BRIGHTNESS = 0.07;

/** The four bronzes at 0.15 to 0.8 are the landing picture's own palette. */
export const RAMP: readonly RampStop[] = [
  { at: 0, colour: [14, 14, 14] },
  { at: 0.15, colour: [30, 22, 14] },
  { at: 0.35, colour: [64, 46, 28] },
  { at: 0.6, colour: [112, 80, 46] },
  { at: 0.8, colour: [160, 118, 72] },
  { at: 0.96, colour: [208, 161, 98] },
  { at: 1.15, colour: [237, 231, 214] },
];

/** The CSS colour of a grain of the given brightness, blended between two stops. */
export function rampColour(brightness: number): string {
  let i = 1;
  while (i < RAMP.length - 1 && RAMP[i].at < brightness) i++;
  const from = RAMP[i - 1];
  const to = RAMP[i];
  const t = clamp((brightness - from.at) / (to.at - from.at));
  const channels = from.colour.map((value, k) => Math.round(value + (to.colour[k] - value) * t));
  return `rgb(${channels.join(',')})`;
}

/** Shades per unit of brightness. More than the eye can tell apart. */
const SHADES = 64;
const shades: string[] = [];

/** `rampColour` from a small table, for drawing tens of thousands of grains a frame. */
export function grainColour(brightness: number): string {
  const shade = Math.round(brightness * SHADES);
  return (shades[shade] ??= rampColour(shade / SHADES));
}
