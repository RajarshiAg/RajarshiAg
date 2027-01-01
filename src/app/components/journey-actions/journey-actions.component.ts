import { Component, inject } from '@angular/core';

import { PROFILE } from '../../content/profile.generated.content';
import { FilmClock } from '../../services/film-clock.service';
import { STORY_PAGE } from '../../services/story-page.token';

/** Resume download and a jump to the contact scene. */
@Component({
  selector: 'app-journey-actions',
  templateUrl: './journey-actions.component.html',
  styleUrl: './journey-actions.component.scss',
})
export class JourneyActions {
  private readonly clock = inject(FilmClock);
  private readonly page = inject(STORY_PAGE);
  private readonly target = this.page.chapters[this.page.chapters.length - 1];

  protected readonly resume = PROFILE.cv;
  protected readonly contactAnchor = `${this.page.path}#scene-${this.target.scene}`;

  protected contact(event: MouseEvent): void {
    // A modified click asks the browser for a new tab or window.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    this.clock.jumpTo(this.target.scene, this.target.at);
  }
}
