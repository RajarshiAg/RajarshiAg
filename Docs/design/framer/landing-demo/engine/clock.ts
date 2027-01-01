// The live site's FilmClock and AutoScroll without Angular.
import { clamp, smoothstep } from '../../../../../src/app/film/math.film';

const FOLLOW_RATE = 9;
const VELOCITY_RATE = 10;
const ARRIVED = 0.2;
const LONGEST_STEP = 0.05;
const GLIDE_MS = 160;
const CALM_PROGRESS = 0.6;

export const TIMING: any = {
  hero: { play: 1, at: 0, hold: 0.15 },
  belief: { play: 0.9, at: 0.5, hold: 0.8 },
  proof: { play: 0.9, at: 0.5, hold: 0.9 },
  episode: { play: 0.9, at: 0.5, hold: 1.3 },
  about: { play: 0.9, at: 0.5, hold: 1.3 },
  contact: { play: 0.8, at: 0, hold: 0 },
};

export const spanOf = (kind: string): number => TIMING[kind].play + TIMING[kind].hold;

const textProgress = (progress: number, { play, at, hold }: any): number => {
  let played = progress * (play + hold);
  const start = at * play;
  if (played > start) played = Math.max(start, played - hold);
  return Math.min(1, played / play);
};

export interface Scene {
  kind: string;
  element?: HTMLElement | null;
  text?: HTMLElement | null;
  top: number;
  length: number;
  progress: number;
  listeners: Set<(t: number) => void>;
}

export const makeScene = (kind: string): Scene => ({
  kind,
  top: 0,
  length: 1,
  progress: 0,
  listeners: new Set(),
});

class Clock {
  velocity = 0;
  total = 0;
  stageHeight = 1;
  textTops: readonly number[] = [];
  scenes: Scene[] = [];
  private front = 0;
  private readonly frames = new Set<(now: number) => void>();
  private position = -1;
  private previous = 0;
  private frame = 0;
  private glide = 0;
  private stale = true;
  private probe?: HTMLElement;
  private observer?: ResizeObserver;

  readonly chapter = (): number => this.front;
  readonly mode = () => 'film' as const;
  readonly calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
  readonly progress = (i: number): number => this.scenes[i]?.progress ?? 0;
  readonly span = (i: number): number =>
    (this.scenes[i]?.length ?? this.stageHeight) / this.stageHeight;

  join(scene: Scene): () => void {
    this.scenes = [...this.scenes, scene].sort((a, b) =>
      a.element!.compareDocumentPosition(b.element!) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    );
    if (!this.probe) this.start();
    this.observer!.observe(scene.element!);
    if (scene.text) this.observer!.observe(scene.text);
    this.stale = true;
    return () => {
      this.scenes = this.scenes.filter((other) => other !== scene);
      if (!this.scenes.length) this.stop();
    };
  }

  onText(scene: Scene, listener: (t: number) => void): () => void {
    const emit = (progress: number) =>
      listener(this.calm() ? progress : textProgress(progress, TIMING[scene.kind]));
    scene.listeners.add(emit);
    emit(scene.progress);
    return () => void scene.listeners.delete(emit);
  }

  onFrame(listener: (now: number) => void): () => void {
    this.frames.add(listener);
    return () => void this.frames.delete(listener);
  }

  jumpTo(i: number, at: number): void {
    const scene = this.scenes[i];
    if (!scene) return;
    const to = i ? scene.top + at * scene.length : 0;
    this.stopGlide();
    if (this.calm()) return scrollTo({ top: to, behavior: 'instant' });
    const from = scrollY;
    const started = performance.now();
    const step = (now: number) => {
      const share = clamp((now - started) / GLIDE_MS);
      scrollTo({ top: from + (to - from) * smoothstep(0, 1, share), behavior: 'instant' });
      this.glide = share < 1 ? requestAnimationFrame(step) : 0;
    };
    this.glide = requestAnimationFrame(step);
  }

  get gliding(): boolean {
    return this.glide !== 0;
  }

  private readonly stopGlide = (): void => {
    cancelAnimationFrame(this.glide);
    this.glide = 0;
  };

  private start(): void {
    const probe = (this.probe = document.createElement('div'));
    probe.style.cssText =
      'position:fixed;top:0;width:0;height:100svh;visibility:hidden;pointer-events:none';
    document.body.append(probe);
    this.observer = new ResizeObserver(() => (this.stale = true));
    this.observer.observe(probe);
    addEventListener('wheel', this.stopGlide, { passive: true });
    addEventListener('touchstart', this.stopGlide, { passive: true });
    this.position = -1;
    this.frame = requestAnimationFrame(this.tick);
  }

  private stop(): void {
    autoScroll.pause();
    cancelAnimationFrame(this.frame);
    this.stopGlide();
    this.observer?.disconnect();
    removeEventListener('wheel', this.stopGlide);
    removeEventListener('touchstart', this.stopGlide);
    this.probe?.remove();
    this.probe = undefined;
  }

  private measure(): void {
    this.stale = false;
    this.stageHeight = this.probe?.offsetHeight || innerHeight || 1;
    for (const scene of this.scenes) {
      const box = scene.element!.getBoundingClientRect();
      scene.top = box.top + scrollY;
      scene.length = Math.max(1, box.height - this.stageHeight);
    }
    this.textTops = this.scenes.map(({ text }) => text?.offsetTop || 0);
  }

  private readonly tick = (now: number): void => {
    this.frame = requestAnimationFrame(this.tick);
    const step = Math.min(LONGEST_STEP, (now - this.previous) / 1000 || 0.016);
    this.previous = now;
    if (this.stale) this.measure();
    const target = Math.max(0, scrollY);
    const calm = this.calm();
    if (this.position < 0 || calm) this.position = target;
    const before = this.position;
    this.position += (target - this.position) * (1 - Math.exp(-step * FOLLOW_RATE));
    if (Math.abs(target - this.position) < ARRIVED) this.position = target;
    const speed = (this.position - before) / this.stageHeight / step;
    this.velocity += (speed - this.velocity) * (1 - Math.exp(-step * VELOCITY_RATE));

    let front = 0;
    let end = 1;
    const last = this.scenes.length - 1;
    this.scenes.forEach((scene, i) => {
      const raw = (this.position - scene.top) / scene.length;
      if (raw >= 0) front = i;
      end = scene.top + scene.length;
      const held = i ? (raw >= 0 && (raw < 1 || i === last) ? CALM_PROGRESS : 0) : raw < 1 ? 0 : 1;
      const progress = calm ? held : clamp(raw);
      if (progress === scene.progress) return;
      scene.progress = progress;
      scene.listeners.forEach((listener) => listener(progress));
    });
    this.front = front;
    this.total = clamp(this.position / end);
    for (const listener of this.frames) listener(now);
  };
}

export const clock = new Clock();

const WORDS_PER_SECOND = 4.6;
const LOOKING_SECONDS = 2;
const PASSING_SPEED = 0.6;
const STARTING_SPEED = 0.8;
const ARRIVING = 0.16;
const LEAVING = 0.88;
const EASE_RATE = 3;
const NUDGED_PX = 4;
const LATE_SECONDS = 0.25;
const TAKE_OVER_KEYS = new Set(
  'ArrowUp ArrowDown PageUp PageDown Home End Tab Escape Enter'.split(' ').concat(' '),
);

/** Words on a scene's page. `innerText` is empty while the text waits out of sight. */
function countWords(element?: HTMLElement | null): number {
  if (!element) return 0;
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let words = 0;
  while (walker.nextNode()) {
    const { parentElement, data } = walker.currentNode as Text;
    if (parentElement?.tagName !== 'STYLE') words += data.split(/\s+/).filter(Boolean).length;
  }
  return words;
}

const readingSeconds = (scene: Scene): number =>
  LOOKING_SECONDS + countWords(scene.text) / WORDS_PER_SECOND;

class AutoScroll {
  playing = false;
  readonly watchers = new Set<() => void>();
  private position = 0;
  private speed = 0;
  private startScene = 0;
  private previous = 0;
  private seconds: number[] = [];
  private stopFrames?: () => void;
  private controls?: Element;
  private wakeLock?: Promise<any>;

  play(controls: Element): void {
    if (this.playing) return;
    this.controls = controls;
    const restart = scrollY >= this.end() - 1;
    if (restart) scrollTo({ top: 0, behavior: 'instant' });
    this.position = scrollY;
    this.speed = STARTING_SPEED / 2;
    this.startScene = restart ? 0 : clock.chapter();
    this.previous = 0;
    this.seconds = clock.scenes.map(readingSeconds);
    this.set(true);
    this.stopFrames = clock.onFrame(this.step);
    addEventListener('wheel', this.takeOver, { passive: true });
    addEventListener('pointerdown', this.takeOver);
    addEventListener('keydown', this.takeOverByKey);
    document.addEventListener('visibilitychange', this.pause);
    this.wakeLock = navigator.wakeLock?.request('screen').catch(() => undefined);
  }

  readonly pause = (): void => {
    if (!this.playing) return;
    this.set(false);
    this.stopFrames?.();
    removeEventListener('wheel', this.takeOver);
    removeEventListener('pointerdown', this.takeOver);
    removeEventListener('keydown', this.takeOverByKey);
    document.removeEventListener('visibilitychange', this.pause);
    void this.wakeLock?.then((lock) => lock?.release());
  };

  private set(playing: boolean): void {
    this.playing = playing;
    this.watchers.forEach((watcher) => watcher());
  }

  private readonly takeOver = (event: Event): void => {
    if (!this.controls?.contains(event.target as Node)) this.pause();
  };

  private readonly takeOverByKey = (event: KeyboardEvent): void => {
    if (TAKE_OVER_KEYS.has(event.key)) this.takeOver(event);
  };

  private readonly step = (now: number): void => {
    const elapsed = this.previous ? (now - this.previous) / 1000 : 0;
    this.previous = now;
    const late = this.speed * clock.stageHeight * LATE_SECONDS;
    if (Math.abs(scrollY - this.position) > NUDGED_PX + late) return this.pause();
    const seconds = Math.min(LONGEST_STEP, elapsed);
    this.speed += (this.pace() - this.speed) * (1 - Math.exp(-seconds * EASE_RATE));
    this.position = Math.min(
      this.end(),
      this.position + this.speed * clock.stageHeight * seconds,
    );
    scrollTo({ top: this.position, behavior: 'instant' });
    if (this.position >= this.end()) this.pause();
  };

  private pace(): number {
    const scene = clock.chapter();
    // The last scene is an invitation to act, so there is nothing to slow down for.
    if (scene === this.startScene || scene === clock.scenes.length - 1) return STARTING_SPEED;
    const progress = clamp(clock.progress(scene));
    const reading = (clock.span(scene) * (LEAVING - ARRIVING)) / this.seconds[scene];
    const passing =
      1 - smoothstep(0, ARRIVING, progress) + smoothstep(LEAVING, (1 + LEAVING) / 2, progress);
    return reading + Math.max(0, PASSING_SPEED - reading) * passing;
  }

  private end(): number {
    return document.documentElement.scrollHeight - innerHeight;
  }
}

export const autoScroll = new AutoScroll();
