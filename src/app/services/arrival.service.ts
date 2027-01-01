import { Service, inject } from '@angular/core';
import { Router } from '@angular/router';

import type { PagePlace, StoryPage } from '../interfaces';

const TOP: PagePlace = { scene: 0, at: 0 };

/** Knows where on a page a reader coming from the other page should start. */
@Service()
export class Arrival {
  private readonly router = inject(Router);
  private readonly left = new Map<string, PagePlace>();

  /** Remembers where a page was left, for the browser's Back and Forward buttons. */
  leave({ path }: StoryPage, place: PagePlace): void {
    this.left.set(path, place);
  }

  /** Null on a first visit, which the browser sees to by itself. */
  place({ path, chapters }: StoryPage): PagePlace | null {
    const navigation = this.router.currentNavigation();
    if (!this.router.navigated || !navigation) return null;
    if (navigation.trigger === 'popstate') return this.left.get(path) ?? TOP;
    const { fragment } = navigation.extractedUrl;
    return chapters.find(({ scene }) => fragment === `scene-${scene}`) ?? TOP;
  }
}
