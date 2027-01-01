import type { FrameListener, ProgressListener } from '../types/clock-listeners';
import { Service, afterRenderEffect, signal } from '@angular/core';

import { clamp, smoothstep } from '../film/math.film';
import { prefersReducedMotion } from '../helpers/reduced-motion.helper';
import type { PagePlace, SceneTrack } from '../interfaces';
import type { PageMode } from '../types/page-mode';

/** How fast the page's picture closes on the real scroll position, per second. */
const FOLLOW_RATE = 9;
/** How fast the measured speed follows the real one, per second. */
const VELOCITY_RATE = 10;
/** Closer than this many pixels counts as arrived. */
const ARRIVED = 0.2;
const LONGEST_STEP = 0.05;
/** Time a jump takes. The clock's own smoothing adds the long soft landing. */
const GLIDE_MS = 160;
/** The pose a scene holds when the reader asked for less movement. */
const CALM_PROGRESS = 0.6;

const textOf = (scene: HTMLElement): HTMLElement | null => scene.querySelector('.column');

/**
 * The one clock the whole page runs on.
 *
 * It follows the native scroll position softly and turns it into progress
 * through each scene. The grains and the text both read it, so they never drift
 * apart, and scrolling back plays everything backwards. It only ever reads the
 * scroll position while the reader is scrolling: wheel and touch stay native.
 *
 * Each page provides its own, so nothing carries over from one page to the next.
 */
@Service({ autoProvided: false })
export class FilmClock {
  /** The scene in front. */
  readonly chapter = signal(0);
  /** How the page is laid out. */
  readonly mode = signal<PageMode>('film');
  /** The reader asked for less movement: scenes hold one pose and cut. */
  readonly calm = signal(false);

  /** Screens scrolled per second, smoothed. Negative on the way up. */
  velocity = 0;
  /** 0..1 through the page. */
  total = 0;
  /** Where the page is. Outlasts its scenes, so it can be read as the page goes away. */
  place: PagePlace = { scene: 0, at: 0 };
  /** Height of the visible stage with a phone's toolbars showing. */
  stageHeight = 1;

  /** Where each scene's text starts, in pixels from the top of the stage. */
  textTops: readonly number[] = [];

  private readonly tracks: (SceneTrack | undefined)[] = [];
  private readonly progressListeners = new Map<number, Set<ProgressListener>>();
  private readonly frameListeners = new Set<FrameListener>();
  private position = -1;
  private previousFrame = 0;
  private frame = 0;
  private glide = 0;
  /** Scenes have to be read again before the next frame is drawn. */
  private stale = false;
  private probe?: HTMLElement;

  constructor() {
    // A new mode lays scenes out differently, even when no observed size changes.
    // Waiting for the render means the new layout is in the page.
    afterRenderEffect(() => {
      this.mode();
      this.stale = true;
    });
  }

  /** Starts the clock. `probe` is an element as tall as the visible stage. */
  start(probe: HTMLElement): () => void {
    this.probe = probe;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const readMotion = () => this.calm.set(prefersReducedMotion());
    const measure = () => this.measure();
    const stopGlide = () => this.stopGlide();
    readMotion();
    motion.addEventListener('change', readMotion);
    // Scene lengths are set in stage heights, which a phone's toolbars do not
    // change, so scrolling never triggers a measurement.
    const observer = new ResizeObserver(measure);
    observer.observe(probe);
    observer.observe(document.body);
    for (const track of this.tracks) {
      const text = track && textOf(track.element);
      if (text) observer.observe(text);
    }
    addEventListener('wheel', stopGlide, { passive: true });
    addEventListener('touchstart', stopGlide, { passive: true });
    measure();
    this.frame = requestAnimationFrame(this.tick);
    return () => {
      cancelAnimationFrame(this.frame);
      this.stopGlide();
      observer.disconnect();
      motion.removeEventListener('change', readMotion);
      removeEventListener('wheel', stopGlide);
      removeEventListener('touchstart', stopGlide);
      this.position = -1;
      this.probe = undefined;
    };
  }

  register(scene: number, element: HTMLElement): () => void {
    this.tracks[scene] = { element, top: 0, length: 1, progress: 0 };
    this.stale = true;
    return () => {
      this.tracks[scene] = undefined;
    };
  }

  /** Calls back with the scene's progress now, and again whenever it changes. */
  onProgress(scene: number, listener: ProgressListener): () => void {
    const listeners = this.progressListeners.get(scene) ?? new Set();
    this.progressListeners.set(scene, listeners.add(listener));
    listener(this.progress(scene));
    return () => void listeners.delete(listener);
  }

  /** Calls back on every frame, after all progress is up to date. */
  onFrame(listener: FrameListener): () => void {
    this.frameListeners.add(listener);
    return () => void this.frameListeners.delete(listener);
  }

  progress(scene: number): number {
    return this.tracks[scene]?.progress ?? 0;
  }

  /** Length of a scene in stage heights. */
  span(scene: number): number {
    return (this.tracks[scene]?.length ?? this.stageHeight) / this.stageHeight;
  }

  /** Moves the page to a point inside a scene, by a quick glide or a clean cut. */
  jumpTo(scene: number, at: number, cut = this.calm()): void {
    const track = this.tracks[scene];
    if (!track) return;
    const to = scene === 0 ? 0 : track.top + (this.mode() === 'flow' ? 0 : at * track.length);
    this.stopGlide();
    if (cut) {
      scrollTo({ top: to, behavior: 'instant' });
      this.position = -1;
      return;
    }
    this.glideTo(to);
  }

  get gliding(): boolean {
    return this.glide !== 0;
  }

  private glideTo(to: number): void {
    const from = scrollY;
    const started = performance.now();
    const step = (now: number) => {
      const share = clamp((now - started) / GLIDE_MS);
      scrollTo({ top: from + (to - from) * smoothstep(0, 1, share), behavior: 'instant' });
      this.glide = share < 1 ? requestAnimationFrame(step) : 0;
    };
    this.glide = requestAnimationFrame(step);
  }

  private stopGlide(): void {
    cancelAnimationFrame(this.glide);
    this.glide = 0;
  }

  /** Reads where every scene lies. The only place that touches layout. */
  private measure(): void {
    this.stale = false;
    this.stageHeight = this.probe?.offsetHeight || innerHeight || 1;
    const overlap = this.mode() === 'film' ? this.stageHeight : 0;
    for (const track of this.tracks) {
      if (!track) continue;
      const box = track.element.getBoundingClientRect();
      track.top = box.top + scrollY;
      track.length = Math.max(1, box.height - overlap);
    }
    // offsetTop ignores transforms, so moving text reads the same as resting text.
    this.textTops = this.tracks.map((track) => (track && textOf(track.element)?.offsetTop) || 0);
  }

  private readonly tick = (now: number): void => {
    this.frame = requestAnimationFrame(this.tick);
    const step = Math.min(LONGEST_STEP, (now - this.previousFrame) / 1000 || 0.016);
    this.previousFrame = now;
    if (this.stale) this.measure();
    this.follow(step);
    this.playScenes();
    for (const listener of this.frameListeners) listener(now);
  };

  private follow(step: number): void {
    // Rubber-band overscroll goes negative, which would read as "not started".
    const target = Math.max(0, scrollY);
    if (this.position < 0 || this.calm()) this.position = target;
    const before = this.position;
    this.position += (target - this.position) * (1 - Math.exp(-step * FOLLOW_RATE));
    if (Math.abs(target - this.position) < ARRIVED) this.position = target;
    const speed = (this.position - before) / this.stageHeight / step;
    this.velocity += (speed - this.velocity) * (1 - Math.exp(-step * VELOCITY_RATE));
  }

  private playScenes(): void {
    let front = 0;
    let end = 1;
    const last = this.tracks.length - 1;
    this.tracks.forEach((track, scene) => {
      if (!track) return;
      const raw = (this.position - track.top) / track.length;
      if (raw >= 0) front = scene;
      end = track.top + track.length;
      const progress = this.calm() ? this.calmProgress(scene, last, raw) : clamp(raw);
      if (progress === track.progress) return;
      track.progress = progress;
      this.progressListeners.get(scene)?.forEach((listener) => listener(progress));
    });
    this.total = clamp(this.position / end);
    this.chapter.set(front);
    this.place = { scene: front, at: this.progress(front) };
  }

  /** Reduced motion: a scene is either away or fully up, with a clean cut between. */
  private calmProgress(scene: number, last: number, raw: number): number {
    if (scene === 0) return raw < 1 ? 0 : 1;
    return raw >= 0 && (raw < 1 || scene === last) ? CALM_PROGRESS : 0;
  }
}
