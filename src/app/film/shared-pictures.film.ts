import type { ScenePicture } from '../interfaces';
import { book } from './formations/book.formation';
import { minutes } from './formations/minutes.formation';
import { sortByHand } from './formations/sort-by-hand.formation';

// The pictures that the landing page and the full story both show.

export const HERO_PICTURE: ScenePicture = { formation: null, side: 1, name: 'Rajarshi Agarwal' };

export const BY_HAND_PICTURE: ScenePicture = {
  formation: sortByHand,
  side: 1,
  name: 'How I work',
  pace: 0.86,
};

export const MINUTES_PICTURE: ScenePicture = {
  formation: minutes,
  side: 1,
  name: 'The impact',
  labels: [
    { text: 'minutes of analyst time per item', x: 0, y: 1.17, from: 0.12, align: 'center' },
  ],
};

export const ABOUT_PICTURE: ScenePicture = { formation: book, side: -1, name: 'About' };

export const CONTACT_PICTURE: ScenePicture = { formation: null, side: 1, name: 'Contact' };
