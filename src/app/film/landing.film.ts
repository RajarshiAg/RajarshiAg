import type { Formation } from '../types/formation';
import type { ScenePicture } from '../interfaces';
import { climb } from './formations/climb.formation';
import {
  ABOUT_PICTURE,
  BY_HAND_PICTURE,
  CONTACT_PICTURE,
  HERO_PICTURE,
  MINUTES_PICTURE,
} from './shared-pictures.film';

const climbing = (formation: Formation): ScenePicture => ({
  formation,
  side: -1,
  name: 'What I did',
});

/** The picture behind each scene of the landing page, in page order. */
export const LANDING_PICTURES: readonly ScenePicture[] = [
  HERO_PICTURE,
  BY_HAND_PICTURE,
  MINUTES_PICTURE,
  climbing(climb({ first: 0, last: 2, start: 0 })),
  climbing(climb({ first: 3, last: 5, start: 2.6 })),
  climbing(climb({ first: 6, last: 7, start: 5.6, finale: true })),
  ABOUT_PICTURE,
  CONTACT_PICTURE,
];
