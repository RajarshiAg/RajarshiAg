import { Routes } from '@angular/router';
import { Page } from './containers/page/page.container';

export const routes: Routes = [
  { path: '', component: Page },
  {
    path: 'next',
    loadComponent: () => import('./containers/journey/journey.container').then((m) => m.Journey),
  },
  {
    path: 'lab',
    loadComponent: () => import('./containers/lab/lab.container').then((m) => m.Lab),
  },
];
