import type { NavLink } from '../interfaces';

/** The top nav's section links, in page order. The hero is reached by the name. */
export const HERO_TARGET = 'top';

export const NAV_LINKS: NavLink[] = [
  { target: 'how', label: 'How I work' },
  { target: 'reel', label: 'What I did' },
  { target: 'impact', label: 'The impact' },
  { target: 'about', label: 'About' },
  { target: 'contact', label: 'Contact' },
];
