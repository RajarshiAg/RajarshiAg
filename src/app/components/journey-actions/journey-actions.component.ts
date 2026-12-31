import { Component, inject } from '@angular/core';

import { PROFILE } from '../../content/profile.generated.content';
import { FilmClock } from '../../services/film-clock.service';

const CONTACT_SCENE = 21;
/** How far into the contact scene its words are fully up. */
const CONTACT_AT = 0.85;

/** Resume download and a jump to the contact scene. */
@Component({
  selector: 'app-journey-actions',
  templateUrl: './journey-actions.component.html',
  styleUrl: './journey-actions.component.scss',
})
export class JourneyActions {
  private readonly clock = inject(FilmClock);

  protected readonly resume = PROFILE.cv;
  protected readonly contactAnchor = `#scene-${CONTACT_SCENE}`;

  protected contact(event: MouseEvent): void {
    // A modified click asks the browser for a new tab or window.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    this.clock.jumpTo(CONTACT_SCENE, CONTACT_AT);
  }
}
