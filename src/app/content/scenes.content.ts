import type { SceneContent } from '../interfaces/scene-content.interface';
import { ABOUT_SCENES } from './scenes/about.content';
import { AUCTIONS_SCENES } from './scenes/auctions.content';
import { EXTRACTION_SCENES } from './scenes/extraction.content';
import { IMPACT_SCENES } from './scenes/impact.content';
import { OPENING_SCENES } from './scenes/opening.content';

/** Every scene, in page order. */
export const SCENES: readonly SceneContent[] = [
  ...OPENING_SCENES,
  ...AUCTIONS_SCENES,
  ...EXTRACTION_SCENES,
  ...IMPACT_SCENES,
  ...ABOUT_SCENES,
];
