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
import { WALKER_SIZE, drawWalker } from '../../film/walker.film';
import { AutoScroll } from '../../services/auto-scroll.service';
import { FilmClock } from '../../services/film-clock.service';

/** Time the figure takes to set off, and to stop. */
const SET_OFF_MS = 420;
const HOVER_MS = 160;

/** Plays the whole journey by itself, and pauses it. Its mark is a figure
 *  made of the page's grains, who walks while the page plays. */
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
  protected readonly caption = computed(() => (this.playing() ? 'Stop here' : 'Walk me through'));
  /** The landing screen says what the figure is for. Later it speaks only when pointed at. */
  protected readonly introducing = computed(() => this.clock.chapter() === 0 && !this.playing());
  protected readonly hovered = signal(false);
  /** A plain page or one with less movement has no film to play. */
  protected readonly offered = computed(() => this.clock.mode() === 'film' && !this.clock.calm());

  private stride = 0;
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
    this.stride = clamp(this.stride + ((this.playing() ? 1 : -1) * elapsed) / SET_OFF_MS);
    this.hover = clamp(this.hover + ((this.hovered() ? 1 : -1) * elapsed) / HOVER_MS);
    const size = Math.round(WALKER_SIZE * devicePixelRatio);
    if (canvas.width !== size) canvas.width = canvas.height = size;
    const pose = { stride: this.stride, hover: this.hover, total: this.clock.total, now };
    drawWalker(context, pose, devicePixelRatio);
  };
}
