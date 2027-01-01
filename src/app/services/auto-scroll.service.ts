import { DestroyRef, Service, inject, signal } from '@angular/core';

import { clamp, smoothstep } from '../film/math.film';
import { readingSeconds } from '../helpers/reading-time.helper';
import { FilmClock } from './film-clock.service';
import { STORY_PAGE } from './story-page.token';

/** Screens per second between scenes, where there is nothing to read. */
const PASSING_SPEED = 0.6;
/** Screens per second out of the scene it starts in, so that a press shows at once. */
const STARTING_SPEED = 0.8;
/** Share of a scene over which the pace changes from passing to reading, and back. */
const ARRIVING = 0.16;
const LEAVING = 0.88;
/** How quickly the page picks up a new pace, per second. */
const EASE_RATE = 3;
const LONGEST_STEP = 0.05;
/** How far the page may lag behind where it was put before someone else must have scrolled
 *  it: a few pixels, and what it covers in this many seconds. Some browsers report late. */
const NUDGED_PX = 4;
const LATE_SECONDS = 0.25;
/** Keys that scroll or move about the page. Others, as for a screenshot, stop nothing. */
const TAKE_OVER_KEYS = new Set(
  'ArrowUp ArrowDown PageUp PageDown Home End Tab Escape Enter'.split(' ').concat(' '),
);

/** Scrolls the page by itself at a reading pace until the reader takes over. */
@Service({ autoProvided: false })
export class AutoScroll {
  readonly playing = signal(false);

  private readonly clock = inject(FilmClock);
  private readonly seconds = inject(STORY_PAGE).scenes.map(readingSeconds);
  private position = 0;
  private speed = 0;
  /** The scene it was started in, which the reader has already seen. */
  private startScene = 0;
  private previousFrame = 0;
  private stopFrames?: () => void;
  private controls?: Element;
  private wakeLock?: Promise<WakeLockSentinel | undefined>;

  constructor() {
    inject(DestroyRef).onDestroy(this.pause);
  }

  /** `controls` holds the button that called. Input inside it is not taking over. */
  play(controls: Element): void {
    if (this.playing()) return;
    this.controls = controls;
    const restart = scrollY >= this.end() - 1;
    if (restart) scrollTo({ top: 0, behavior: 'instant' });
    this.position = scrollY;
    this.speed = STARTING_SPEED / 2;
    this.startScene = restart ? 0 : this.clock.chapter();
    this.previousFrame = 0;
    this.playing.set(true);
    this.stopFrames = this.clock.onFrame(this.step);
    addEventListener('wheel', this.takeOver, { passive: true });
    addEventListener('pointerdown', this.takeOver);
    addEventListener('keydown', this.takeOverByKey);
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
    removeEventListener('keydown', this.takeOverByKey);
    document.removeEventListener('visibilitychange', this.pause);
    void this.wakeLock?.then((lock) => lock?.release());
  };

  private readonly takeOver = (event: Event): void => {
    if (!this.controls?.contains(event.target as Node)) this.pause();
  };

  private readonly takeOverByKey = (event: KeyboardEvent): void => {
    if (TAKE_OVER_KEYS.has(event.key)) this.takeOver(event);
  };

  private readonly step = (now: number): void => {
    const elapsed = this.previousFrame ? (now - this.previousFrame) / 1000 : 0;
    this.previousFrame = now;
    const late = this.speed * this.clock.stageHeight * LATE_SECONDS;
    if (Math.abs(scrollY - this.position) > NUDGED_PX + late) {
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
    // Lingering where it starts would look as if nothing had started. The last scene asks
    // the reader to act, so there is nothing to slow down for.
    if (scene === this.startScene || scene === this.seconds.length - 1) return STARTING_SPEED;
    const progress = clamp(this.clock.progress(scene));
    const reading = (this.clock.span(scene) * (LEAVING - ARRIVING)) / this.seconds[scene];
    const passing =
      1 - smoothstep(0, ARRIVING, progress) + smoothstep(LEAVING, (1 + LEAVING) / 2, progress);
    return reading + Math.max(0, PASSING_SPEED - reading) * passing;
  }

  private end(): number {
    return document.documentElement.scrollHeight - innerHeight;
  }
}
