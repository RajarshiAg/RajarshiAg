import type { SceneContent } from '../interfaces';

/** An unhurried reader's pace, while also watching a picture. */
const WORDS_PER_SECOND = 4.2;
/** Time to take in the picture, whatever the text. */
const LOOKING_SECONDS = 2;

const countWords = (value: unknown): number => {
  if (typeof value === 'string') return value.split(/\s+/).filter(Boolean).length;
  return value && typeof value === 'object'
    ? Object.values(value).reduce<number>((sum, part) => sum + countWords(part), 0)
    : 0;
};

/** Seconds a scene needs to be read. */
export function readingSeconds({ kind: _, ...text }: SceneContent): number {
  return LOOKING_SECONDS + countWords(text) / WORDS_PER_SECOND;
}
