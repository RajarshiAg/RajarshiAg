import { InjectionToken } from '@angular/core';

import type { StoryPage } from '../interfaces';

/** What the page on show is made of. Each route provides its own. */
export const STORY_PAGE = new InjectionToken<StoryPage>('STORY_PAGE');
