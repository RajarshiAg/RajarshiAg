import { Routes } from '@angular/router';

import { Journey } from './containers/journey/journey.container';
import { LANDING_PAGE } from './content/landing-page.content';
import { STORY_PAGE } from './services/story-page.token';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: Journey,
    providers: [{ provide: STORY_PAGE, useValue: LANDING_PAGE }],
  },
  { path: 'full-story', loadChildren: () => import('./full-story.routes') },
  // The address the page had while it was being built.
  { path: 'next', redirectTo: '' },
];
