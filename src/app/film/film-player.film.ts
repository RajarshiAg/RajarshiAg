import type { LabelSpot } from '../interfaces';
import type { FilmClock } from '../services/film-clock.service';
import { Field } from './field.film';
import { labelOpacity, layoutLabels } from './label-layout.film';
import { clamp } from './math.film';
import { OPENING_CUT_MS, OPENING_MS, applyOpening } from './opening.film';
import { pictureBox } from './picture-box.film';
import { createGrainRenderer } from './renderer.film';
import { SCENE_COUNT, SCENE_PICTURES } from './scenes.film';
import { STILL_PROGRESS, shotAt, stillShot } from './shot.film';

const PORTRAIT = '/portrait-grain.webp';
const MAX_PIXEL_RATIO = 2;
const MAX_WIND = 3;
/** The time a still frame is drawn at, so that it is the same every time. */
const STILL_TIME = 5200;
/** Scrolled past this, the reader has left the top. */
const TOP = 4;
/** A pointer position that touches no grain. */
const AWAY = -999;

type FilmSource = Pick<
  FilmClock,
  'onFrame' | 'chapter' | 'progress' | 'span' | 'velocity' | 'stageHeight' | 'calm' | 'mode'
>;

/** The opening plays once per page load. */
let openingPlayed = false;

async function loadPortrait(): Promise<HTMLImageElement | null> {
  try {
    const image = new Image();
    image.src = PORTRAIT;
    await image.decode();
    return image;
  } catch {
    return null;
  }
}

/** Draws the grains and their labels on every frame of the clock. */
export function playFilm(
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  labels: readonly HTMLElement[],
  clock: FilmSource,
): () => void {
  const renderer = createGrainRenderer(canvas);
  if (!renderer) return () => undefined;

  let width = stage.clientWidth;
  let height = stage.clientHeight;
  let field: Field | null = null;
  let built = { width: 0, height: 0, stage: 0 };
  let portrait: HTMLImageElement | null = null;
  let pointerX = AWAY;
  let pointerY = AWAY;
  let opening: { born: number; cut: number } | null = null;
  /** The still frame on the canvas, or -1 when it must be drawn again. */
  let stillScene = -1;
  /** The scene the labels were measured for, or -1 to measure again. */
  let labelScene = -1;
  let labelMode = clock.mode();
  const widths: number[] = [];
  const spots: LabelSpot[] = [];

  const redraw = (): void => {
    stillScene = -1;
    labelScene = -1;
  };

  const rebuild = (): Field => {
    built = { width, height, stage: clock.stageHeight };
    field = new Field(width, height, portrait, built.stage);
    renderer.resize(width, height, Math.min(MAX_PIXEL_RATIO, devicePixelRatio || 1));
    redraw();
    return field;
  };

  const measureLabels = (scene: number): void => {
    const list = SCENE_PICTURES[scene].labels ?? [];
    labelScene = scene;
    widths.length = 0;
    labels.forEach((element, i) => {
      const label = list[i];
      element.textContent = label?.text ?? '';
      element.classList.toggle('big', !!label?.big);
      if (label) widths.push(element.offsetWidth);
      else element.style.opacity = '0';
    });
  };

  const placeLabels = (scene: number, progress: number): void => {
    if (clock.mode() === 'flow') return;
    if (scene !== labelScene) measureLabels(scene);
    const list = SCENE_PICTURES[scene].labels ?? [];
    layoutLabels(list, pictureBox(scene, width, built.stage), widths, width, spots);
    spots.forEach((spot, i) => {
      const { style } = labels[i];
      style.opacity = labelOpacity(list[i], progress).toFixed(3);
      style.transform = `translate(${spot.x}px,${spot.y}px) translateY(-50%)`;
    });
  };

  const playOpening = (grains: Field, now: number): void => {
    if (!opening) return;
    opening.born ||= now;
    if (!opening.cut && scrollY >= TOP) opening.cut = now;
    const progress = (now - opening.born) / OPENING_MS;
    const keep = opening.cut ? 1 - (now - opening.cut) / OPENING_CUT_MS : 1;
    if (progress >= 1 || keep <= 0 || clock.calm() || clock.mode() === 'flow') opening = null;
    else applyOpening(grains.data, width, height, progress, keep);
  };

  const current = (): Field => {
    const same =
      built.width === width && built.height === height && built.stage === clock.stageHeight;
    return field && same ? field : rebuild();
  };

  const frame = (now: number): void => {
    if (!width || !height) return;
    const grains = current();
    if (clock.mode() !== labelMode) {
      labelMode = clock.mode();
      labelScene = -1;
    }
    const scene = clock.chapter();
    const calm = clock.calm();
    if (calm && scene === stillScene) return;
    stillScene = calm ? scene : -1;
    const progress = calm ? STILL_PROGRESS : clock.progress(scene);
    if (calm) grains.compute(stillShot(scene), STILL_TIME, 0, AWAY, AWAY);
    else {
      const shot = shotAt(scene, progress, clock.span(scene), SCENE_COUNT - 1);
      const wind = clamp(clock.velocity, -MAX_WIND, MAX_WIND);
      grains.compute(shot, now, wind, pointerX, pointerY);
    }
    playOpening(grains, now);
    renderer.draw(grains.data, grains.count);
    placeLabels(scene, progress);
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse') return;
    pointerX = event.clientX;
    pointerY = event.clientY;
  };
  // A phone's toolbars leave the stage's size alone, so scrolling never rebuilds.
  const observer = new ResizeObserver(() => {
    width = stage.clientWidth;
    height = stage.clientHeight;
  });
  observer.observe(stage);
  addEventListener('pointermove', onPointerMove);
  // A restored canvas comes back blank.
  canvas.addEventListener('webglcontextrestored', redraw);
  canvas.addEventListener('contextrestored', redraw);
  document.fonts?.ready.then(redraw);

  let stopped = false;
  let stopFrames: (() => void) | null = null;
  loadPortrait().then((image) => {
    if (stopped) return;
    portrait = image;
    if (!openingPlayed && !clock.calm() && clock.mode() !== 'flow' && scrollY < TOP)
      opening = { born: 0, cut: 0 };
    openingPlayed = true;
    stopFrames = clock.onFrame(frame);
  });

  return () => {
    stopped = true;
    stopFrames?.();
    observer.disconnect();
    removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('webglcontextrestored', redraw);
    canvas.removeEventListener('contextrestored', redraw);
    renderer.dispose();
  };
}
