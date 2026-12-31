import type { Grain, GrainSeed, PicturePose } from '../interfaces';
import type { FilmPointer } from '../interfaces/film-pointer.interface';
import { smoothstep } from './math.film';

/** Size of a grain in a picture, in units of the picture's scale, and its least size in pixels. */
const PICTURE_GRAIN = 0.0135;
const LEAST_GRAIN = 1;
/** Pixels over which a picture fades out before it reaches a phone's text. */
const TEXT_FADE = 18;
/** Squared reach, in pixels, of the pointer's push. */
const PUSH_REACH = 12000;

const seed: GrainSeed = { a: 0, b: 0, c: 0, d: 0 };
const drawn: Grain = { x: 0, y: 0, size: 1, brightness: 0 };

/** Puts one of `built` grains, the one of rank `order`, at its place in a picture, in stage
 *  pixels. Its four seeds start at `at`. */
export function buildGrain(
  grain: Grain,
  { picture, box, progress }: PicturePose,
  order: number,
  built: number,
  seeds: Float32Array,
  at: number,
): void {
  seed.a = seeds[at];
  seed.b = seeds[at + 1];
  seed.c = seeds[at + 2];
  seed.d = seeds[at + 3];
  drawn.size = 1;
  picture.formation?.(order, order / built, seed, progress, drawn);
  const size = drawn.size * box.scale * PICTURE_GRAIN * (picture.grain ?? 1);
  grain.x = box.centreX + drawn.x * box.scale;
  grain.y = box.centreY + drawn.y * box.scale;
  grain.size = Math.max(LEAST_GRAIN, size);
  grain.brightness = drawn.brightness;
  if (box.textTop) grain.brightness *= smoothstep(box.textTop, box.textTop - TEXT_FADE, grain.y);
}

/** Parts the grains around the pointer and lights them. */
export function pushGrain(grain: Grain, pointer: FilmPointer): void {
  const dx = grain.x - pointer.x;
  const dy = grain.y - pointer.y;
  const distance = dx * dx + dy * dy;
  if (distance >= PUSH_REACH) return;
  const force = (1 - distance / PUSH_REACH) ** 2 * 0.5;
  grain.x += dx * force;
  grain.y += dy * force;
  grain.brightness += force * 0.4;
}
