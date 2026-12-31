import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import { clamp } from '../../film/math.film';
import { MARK_SIZE, drawPlayMark } from '../../film/play-mark.film';
import { AutoScroll } from '../../services/auto-scroll.service';
import { FilmClock } from '../../services/film-clock.service';

/** Time the grains take to change from one shape to the other. */
const MORPH_MS = 520;
const HOVER_MS = 160;

/** Plays the whole journey by itself, and pauses it. Its mark is made of the page's grains. */
@Component({
  selector: 'app-autoplay-button',
  templateUrl: './autoplay-button.component.html',
  styleUrl: './autoplay-button.component.scss',
})
export class AutoplayButton {
  private readonly clock = inject(FilmClock);
  private readonly autoScroll = inject(AutoScroll);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly mark = viewChild<ElementRef<HTMLCanvasElement>>('mark');

  protected readonly playing = this.autoScroll.playing;
  protected readonly hovered = signal(false);
  /** A plain page or one with less movement has no film to play. */
  protected readonly offered = computed(() => this.clock.mode() === 'film' && !this.clock.calm());

  private morph = 0;
  private hover = 0;
  private previousFrame = 0;

  constructor() {
    inject(DestroyRef).onDestroy(this.clock.onFrame(this.draw));
  }

  protected toggle(): void {
    if (this.playing()) this.autoScroll.pause();
    else this.autoScroll.play(this.host);
  }

  private readonly draw = (now: number): void => {
    const elapsed = now - this.previousFrame;
    this.previousFrame = now;
    const canvas = this.mark()?.nativeElement;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    this.morph = clamp(this.morph + ((this.playing() ? 1 : -1) * elapsed) / MORPH_MS);
    this.hover = clamp(this.hover + ((this.hovered() ? 1 : -1) * elapsed) / HOVER_MS);
    const size = Math.round(MARK_SIZE * devicePixelRatio);
    if (canvas.width !== size) canvas.width = canvas.height = size;
    const pose = { morph: this.morph, hover: this.hover, total: this.clock.total, now };
    drawPlayMark(context, pose, devicePixelRatio);
  };
}
