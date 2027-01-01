import { Routes } from '@angular/router';

import { Journey } from './containers/journey/journey.container';
import { FULL_STORY_PAGE } from './content/full-story-page.content';
import { STORY_PAGE } from './services/story-page.token';

/** Loaded on demand, because only this page needs all 22 scenes and their pictures. */
const routes: Routes = [
  {
    path: '',
    component: Journey,
    providers: [{ provide: STORY_PAGE, useValue: FULL_STORY_PAGE }],
  },
];

export default routes;
