import { LANDING_PICTURES } from '../film/landing.film';
import type { StoryPage } from '../interfaces';
import { LANDING_LINK, STORY_LINK } from './page-links.content';
import { PROFILE } from './profile.generated.content';
import { LANDING_TIMING } from './scene-timing.content';
import { ABOUT_SCENES } from './scenes/about.content';
import { IMPACT_SCENES } from './scenes/impact.content';
import { OPENING_SCENES } from './scenes/opening.content';
import { RUNDOWN_SCENES } from './scenes/rundown.content';

const [HERO, BY_HAND] = OPENING_SCENES;
const [, MINUTES] = IMPACT_SCENES;
const [ABOUT] = ABOUT_SCENES;
const CONTACT = ABOUT_SCENES[ABOUT_SCENES.length - 1];

const { identity, meta } = PROFILE;

/** The short page that visitors land on. */
export const LANDING_PAGE: StoryPage = {
  title: `${identity.name}, ${identity.headline}`,
  description: meta.description,
  path: LANDING_LINK.path,
  scenes: [HERO, BY_HAND, MINUTES, ...RUNDOWN_SCENES, ABOUT, CONTACT],
  pictures: LANDING_PICTURES,
  timing: LANDING_TIMING,
  chapters: [
    { label: 'How I work', scene: 1, at: 0.6 },
    { label: 'The impact', scene: 2, at: 0.6 },
    { label: 'What I did', scene: 3, at: 0.6 },
    { label: 'About', scene: 6, at: 0.6 },
    { label: 'Contact', scene: 7, at: 0.85 },
  ],
  other: STORY_LINK,
};
