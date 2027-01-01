import type { PagePlace } from './page-place.interface';

/** One menu entry: the scene it jumps to, and the progress at which that scene's text is up. */
export interface ChapterLink extends PagePlace {
  readonly label: string;
}
