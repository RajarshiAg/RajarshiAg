import type { Grain } from '../interfaces/grain.interface';
import type { GrainSeed } from '../interfaces/grain-seed.interface';

/** Places grain `index` in a picture and writes the result into `grain`.
 *  `share` is the grain's place among all grains, 0..1, and `progress` is the
 *  scene's scroll progress, 0..1, so a picture depends on scroll alone. */
export type Formation = (
  index: number,
  share: number,
  seed: GrainSeed,
  progress: number,
  grain: Grain,
) => void;
