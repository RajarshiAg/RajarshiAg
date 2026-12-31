import { Routes } from '@angular/router';

import { Journey } from './containers/journey/journey.container';

export const routes: Routes = [
  { path: '', component: Journey },
  // The address the page had while it was being built.
  { path: 'next', redirectTo: '' },
];
