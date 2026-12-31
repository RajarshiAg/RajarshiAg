import type { FilmClock } from '../services/film-clock.service';

/** The part of the clock the film reads. */
export type FilmSource = Pick<
  FilmClock,
  | 'onFrame'
  | 'chapter'
  | 'progress'
  | 'span'
  | 'velocity'
  | 'stageHeight'
  | 'textTops'
  | 'calm'
  | 'mode'
>;
