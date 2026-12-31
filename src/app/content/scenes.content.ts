import type { SceneContent } from '../interfaces/scene-content.interface';
import type { SceneKind } from '../types/scene-kind';
import { ABOUT_SCENES } from './scenes/about.content';
import { AUCTIONS_SCENES } from './scenes/auctions.content';
import { EXTRACTION_SCENES } from './scenes/extraction.content';
import { IMPACT_SCENES } from './scenes/impact.content';
import { OPENING_SCENES } from './scenes/opening.content';

/** Scroll length of each kind of scene, in screens. */
export const SCENE_SPANS: Readonly<Record<SceneKind, number>> = {
  hero: 1.2,
  belief: 1.5,
  title: 1.2,
  episode: 2.1,
  proof: 1.5,
  about: 2.1,
  contact: 0.9,
};

/** Every scene, in page order. */
export const SCENES: readonly SceneContent[] = [
  ...OPENING_SCENES,
  ...AUCTIONS_SCENES,
  ...EXTRACTION_SCENES,
  ...IMPACT_SCENES,
  ...ABOUT_SCENES,
];
