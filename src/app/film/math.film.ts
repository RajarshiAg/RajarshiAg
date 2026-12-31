import type { Grain } from '../interfaces';

export const TAU = Math.PI * 2;

/** How far the camera stands from the picture, in picture units. */
const EYE = 3.4;

export const clamp = (value: number, min = 0, max = 1): number =>
  value < min ? min : value > max ? max : value;

export const smoothstep = (from: number, to: number, value: number): number => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

export const fract = (value: number): number => value - Math.floor(value);

export const mix = (from: number, to: number, amount: number): number =>
  from + (to - from) * amount;

/** A repeatable pseudo-random number in 0..1 for a pair of integers. */
export const hash = (a: number, b: number): number =>
  fract(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);

export const gauss = (value: number, centre: number, width: number): number =>
  Math.exp(-(((value - centre) / width) ** 2));

/** Rotates a point about the y axis, then the x axis, and projects it onto the grain. */
export function project(
  grain: Grain,
  x: number,
  y: number,
  z: number,
  tilt: number,
  yaw: number,
): void {
  const cosYaw = Math.cos(yaw);
  const sinYaw = Math.sin(yaw);
  const cosTilt = Math.cos(tilt);
  const sinTilt = Math.sin(tilt);
  const x1 = x * cosYaw + z * sinYaw;
  const z1 = z * cosYaw - x * sinYaw;
  const y1 = y * cosTilt - z1 * sinTilt;
  const z2 = z1 * cosTilt + y * sinTilt;
  const perspective = EYE / (EYE + z2);
  grain.x = x1 * perspective;
  grain.y = y1 * perspective;
  grain.size = perspective;
  grain.brightness *= clamp(1.02 - z2 * 0.42, 0.25, 1.25);
}
