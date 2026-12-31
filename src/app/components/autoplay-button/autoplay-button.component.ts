import { Component, ElementRef, computed, inject } from '@angular/core';

import { AutoScroll } from '../../services/auto-scroll.service';
import { FilmClock } from '../../services/film-clock.service';

/** Plays the whole journey by itself, and pauses it. */
@Component({
  selector: 'app-autoplay-button',
  templateUrl: './autoplay-button.component.html',
  styleUrl: './autoplay-button.component.scss',
})
export class AutoplayButton {
  private readonly clock = inject(FilmClock);
  private readonly autoScroll = inject(AutoScroll);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly playing = this.autoScroll.playing;
  /** A plain page or one with less movement has no film to play. */
  protected readonly offered = computed(() => this.clock.mode() === 'film' && !this.clock.calm());

  protected toggle(): void {
    if (this.playing()) this.autoScroll.pause();
    else this.autoScroll.play(this.host);
  }
}
