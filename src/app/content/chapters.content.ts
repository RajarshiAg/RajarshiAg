import type { ChapterLink } from '../interfaces';

/** The fixed menu's links, in page order. The top is reached by the name. */
export const CHAPTERS: readonly ChapterLink[] = [
  { label: 'How I work', scene: 1, at: 0.66 },
  { label: 'What I did', scene: 5, at: 0.55 },
  { label: 'The impact', scene: 14, at: 0.55 },
  { label: 'About', scene: 18, at: 0.78 },
  { label: 'Contact', scene: 21, at: 0.85 },
];
