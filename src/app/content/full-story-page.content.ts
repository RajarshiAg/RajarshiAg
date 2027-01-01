import { SCENE_PICTURES } from '../film/scenes.film';
import type { StoryPage } from '../interfaces';
import { CHAPTERS } from './chapters.content';
import { LANDING_LINK, STORY_LINK } from './page-links.content';
import { PROFILE } from './profile.generated.content';
import { SCENE_TIMING } from './scene-timing.content';
import { SCENES } from './scenes.content';

const { identity } = PROFILE;

/** Every project and belief in full. */
export const FULL_STORY_PAGE: StoryPage = {
  title: `The full story of ${identity.name}, ${identity.headline}`,
  description: `How ${identity.name} works, eight projects in order, and the impact they had.`,
  path: STORY_LINK.path,
  scenes: SCENES,
  pictures: SCENE_PICTURES,
  timing: SCENE_TIMING,
  chapters: CHAPTERS,
  other: LANDING_LINK,
};
