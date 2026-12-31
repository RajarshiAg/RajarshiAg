import { Service, inject, signal } from '@angular/core';

import { SCENES } from '../content/scenes.content';
import { clamp, smoothstep } from '../film/math.film';
import { readingSeconds } from '../helpers/reading-time.helper';
import { FilmClock } from './film-clock.service';

const SECONDS = SCENES.map(readingSeconds);
/** Screens per second between scenes, where there is nothing to read. */
const PASSING_SPEED = 0.45;
/** Share of a scene over which the pace changes from passing to reading, and back. */
const ARRIVING = 0.12;
const LEAVING = 0.88;
/** How quickly the page picks up a new pace, per second. */
const EASE_RATE = 3;
const LONGEST_STEP = 0.05;
/** Further than this from where the page was put, someone else has scrolled it. */
const NUDGED_PX = 4;

/** Scrolls the page by itself at a reading pace until the reader takes over. */
@Service()
export class AutoScroll {
  readonly playing = signal(false);

  private readonly clock = inject(FilmClock);
  private position = 0;
  private speed = 0;
  private previousFrame = 0;
  private stopFrames?: () => void;
  private controls?: Element;
  private wakeLock?: Promise<WakeLockSentinel | undefined>;

  /** `controls` holds the button that called. Input inside it is not taking over. */
  play(controls: Element): void {
    if (this.playing()) return;
    this.controls = controls;
    if (scrollY >= this.end() - 1) scrollTo({ top: 0, behavior: 'instant' });
    this.position = scrollY;
    this.speed = 0;
    this.previousFrame = 0;
    this.playing.set(true);
    this.stopFrames = this.clock.onFrame(this.step);
    addEventListener('wheel', this.takeOver, { passive: true });
    addEventListener('pointerdown', this.takeOver);
    addEventListener('keydown', this.takeOver);
    document.addEventListener('visibilitychange', this.pause);
    // A phone would dim its screen while the page plays. Not every browser can stop that.
    this.wakeLock = navigator.wakeLock?.request('screen').catch(() => undefined);
  }

  readonly pause = (): void => {
    if (!this.playing()) return;
    this.playing.set(false);
    this.stopFrames?.();
    removeEventListener('wheel', this.takeOver);
    removeEventListener('pointerdown', this.takeOver);
    removeEventListener('keydown', this.takeOver);
    document.removeEventListener('visibilitychange', this.pause);
    void this.wakeLock?.then((lock) => lock?.release());
  };

  private readonly takeOver = (event: Event): void => {
    if (!this.controls?.contains(event.target as Node)) this.pause();
  };

  private readonly step = (now: number): void => {
    const elapsed = this.previousFrame ? (now - this.previousFrame) / 1000 : 0;
    this.previousFrame = now;
    if (Math.abs(scrollY - this.position) > NUDGED_PX) {
      this.pause();
      return;
    }
    const seconds = Math.min(LONGEST_STEP, elapsed);
    this.speed += (this.pace() - this.speed) * (1 - Math.exp(-seconds * EASE_RATE));
    this.position = Math.min(
      this.end(),
      this.position + this.speed * this.clock.stageHeight * seconds,
    );
    scrollTo({ top: this.position, behavior: 'instant' });
    if (this.position >= this.end()) this.pause();
  };

  /** Screens per second here: slow enough to read the scene, quicker between scenes. */
  private pace(): number {
    const scene = this.clock.chapter();
    const progress = clamp(this.clock.progress(scene));
    const reading = (this.clock.span(scene) * (LEAVING - ARRIVING)) / SECONDS[scene];
    const passing =
      1 - smoothstep(0, ARRIVING, progress) + smoothstep(LEAVING, (1 + LEAVING) / 2, progress);
    return reading + Math.max(0, PASSING_SPEED - reading) * passing;
  }

  private end(): number {
    return document.documentElement.scrollHeight - innerHeight;
  }
}
