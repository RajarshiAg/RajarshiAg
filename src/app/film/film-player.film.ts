import type { FilmSource } from '../types/film-source';
import type { LabelSpot, Shot } from '../interfaces';
import type { FilmPointer } from '../interfaces/film-pointer.interface';
import type { LabelSize } from '../interfaces/label-size.interface';
import { Field } from './field.film';
import { HERO_LOOK } from './hero-look.film';
import { bigLabelSize, labelOpacity, layoutLabels } from './label-layout.film';
import { clamp } from './math.film';
import { OPENING_CUT_MS, OPENING_MS, applyOpening } from './opening.film';
import { labelRoom, pictureBox } from './picture-box.film';
import { createGrainRenderer } from './renderer.film';
import { SCENE_COUNT, SCENE_PICTURES } from './scenes.film';
import { STILL_PROGRESS, shotAt, stillShot } from './shot.film';

const PORTRAIT = '/portrait-grain.webp';
const MAX_PIXEL_RATIO = 3;
/** Time a frame may spend moving grains. Past it, the fine grains take turns. */
const GRAIN_BUDGET_MS = 5;
const MOST_TURNS = 6;
const MAX_WIND = 3;
/** The time a still frame is drawn at, so that it is the same every time. */
const STILL_TIME = 5200;
const STILL_PORTRAIT_TIME = 0;
/** How long the first frame waits for the portrait, so the opening can build it. */
const PORTRAIT_WAIT_MS = 1200;
/** A size has to hold this long before the grains are dealt out again. */
const SETTLE_MS = 120;
/** Scrolled past this, the reader has left the top. */
const TOP = 4;
/** A pointer position that touches no grain. */
const AWAY = -999;

/** Where the light on the landing picture first falls, as a share of the stage. */
const LIGHT_START_X = 0.65;
const LIGHT_START_Y = 0.45;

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
  veil: HTMLElement,
  clock: FilmSource,
): () => void {
  const renderer = createGrainRenderer(canvas);
  if (!renderer) return () => undefined;

  let width = stage.clientWidth;
  let height = stage.clientHeight;
  let field: Field | null = null;
  let built = { width: 0, stage: 0, textTops: clock.textTops, key: '' };
  let pending = { key: '', since: 0 };
  let portrait: HTMLImageElement | null = null;
  const finePointer = matchMedia('(pointer: fine)').matches;
  /** No mouse yet, and its light where the landing picture first shows it. */
  const restingPointer = (): FilmPointer => ({
    x: AWAY,
    y: AWAY,
    lightX: finePointer ? width * LIGHT_START_X : AWAY,
    lightY: finePointer ? height * LIGHT_START_Y : AWAY,
  });
  const pointer = restingPointer();
  let opening: { born: number; cut: number } | null = null;
  /** The still frame on the canvas, or -1 when it must be drawn again. */
  let stillScene = -1;
  /** The scene the labels were measured for, or -1 to measure again. */
  let labelScene = -1;
  let labelMode = clock.mode();
  /** About how long all the grains take to move, in ms. */
  let grainCost = 0;
  const sizes: LabelSize[] = [];
  const spots: LabelSpot[] = [];

  const redraw = (): void => {
    stillScene = -1;
    labelScene = -1;
  };

  const pixelRatio = (): number => Math.min(MAX_PIXEL_RATIO, devicePixelRatio || 1);
  const sizeKey = (): string =>
    [width, height, clock.stageHeight, pixelRatio(), clock.textTops].join();

  const rebuild = (): Field => {
    built = { width, stage: clock.stageHeight, textTops: clock.textTops, key: sizeKey() };
    field = new Field(width, height, portrait, built.stage, built.textTops);
    renderer.resize(width, height, pixelRatio());
    redraw();
    return field;
  };

  const measureLabels = (scene: number): void => {
    const list = SCENE_PICTURES[scene].labels ?? [];
    const { width: across, stage: down, textTops } = built;
    const big = `${bigLabelSize(pictureBox(scene, across, down, textTops[scene]))}px`;
    labelScene = scene;
    sizes.length = 0;
    labels.forEach((element, i) => {
      const label = list[i];
      element.textContent = label?.text ?? '';
      element.style.fontSize = label?.big ? big : '';
      if (label) sizes.push({ width: element.offsetWidth, height: element.offsetHeight });
      else element.style.opacity = '0';
    });
  };

  const placeLabels = (scene: number, progress: number): void => {
    if (clock.mode() === 'flow') return;
    if (scene !== labelScene) measureLabels(scene);
    const list = SCENE_PICTURES[scene].labels ?? [];
    const box = pictureBox(scene, built.width, built.stage, built.textTops[scene]);
    const room = labelRoom(scene, built.width, built.stage, built.textTops[scene]);
    layoutLabels(list, box, sizes, room, spots);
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

  /** The light rests mid-stage until the mouse moves, then trails it. */
  const trailLight = (): void => {
    if (!finePointer) return;
    const moved = pointer.x !== AWAY;
    const targetX = moved ? pointer.x : width / 2;
    const targetY = moved ? pointer.y : height / 2;
    pointer.lightX += (targetX - pointer.lightX) * HERO_LOOK.pointerDamping;
    pointer.lightY += (targetY - pointer.lightY) * HERO_LOOK.pointerDamping;
  };

  /** Moves the grains, in as many turns as this device needs to keep up. */
  const moveGrains = (grains: Field, shot: Shot, now: number, wind: number): void => {
    const turns = clamp(Math.ceil(grainCost / GRAIN_BUDGET_MS), 1, MOST_TURNS);
    const started = performance.now();
    const share = grains.compute(shot, now, wind, pointer, turns);
    if (share) grainCost += ((performance.now() - started) / share - grainCost) * 0.25;
  };

  /** The veil behind the landing text comes and goes with the portrait. */
  const veilPortrait = ({ from, to, travel }: Shot): void => {
    const leaving = SCENE_PICTURES[from].formation ? 0 : 1 - travel;
    const arriving = SCENE_PICTURES[to].formation ? 0 : travel;
    veil.style.opacity = (leaving + arriving).toFixed(3);
  };

  const current = (now: number): Field => {
    if (!field) return rebuild();
    const key = sizeKey();
    if (key === built.key) return field;
    if (key !== pending.key) pending = { key, since: now };
    return now - pending.since < SETTLE_MS ? field : rebuild();
  };

  const frame = (now: number): void => {
    if (!width || !height) return;
    const grains = current(now);
    if (clock.mode() !== labelMode) {
      labelMode = clock.mode();
      labelScene = -1;
    }
    const scene = clock.chapter();
    const calm = clock.calm();
    if (calm && scene === stillScene) return;
    stillScene = calm ? scene : -1;
    const progress = calm ? STILL_PROGRESS : clock.progress(scene);
    if (calm) {
      const time = SCENE_PICTURES[scene].formation ? STILL_TIME : STILL_PORTRAIT_TIME;
      grains.compute(stillShot(scene), time, 0, restingPointer());
      veilPortrait(stillShot(scene));
    } else {
      const shot = shotAt(scene, progress, clock.span(scene), SCENE_COUNT - 1);
      const wind = clamp(clock.velocity, -MAX_WIND, MAX_WIND);
      trailLight();
      moveGrains(grains, shot, now, wind);
      veilPortrait(shot);
    }
    playOpening(grains, now);
    renderer.draw(grains.data, grains.count);
    placeLabels(scene, progress);
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse') return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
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
  const start = (): void => {
    if (stopped || stopFrames) return;
    if (!openingPlayed && !clock.calm() && clock.mode() !== 'flow' && scrollY < TOP)
      opening = { born: 0, cut: 0 };
    openingPlayed = true;
    stopFrames = clock.onFrame(frame);
  };
  const waiting = setTimeout(start, PORTRAIT_WAIT_MS);
  loadPortrait().then((image) => {
    portrait = image;
    field = null;
    start();
  });

  return () => {
    stopped = true;
    clearTimeout(waiting);
    stopFrames?.();
    observer.disconnect();
    removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('webglcontextrestored', redraw);
    canvas.removeEventListener('contextrestored', redraw);
    renderer.dispose();
  };
}
