import type { MarkGrain } from '../interfaces/mark-grain.interface';
import type { MarkPose } from '../interfaces/mark-pose.interface';
import { TAU, clamp, smoothstep } from './math.film';
import { grainColour } from './ramp.film';
import { seededRandom } from './random.film';

/** Width and height of the mark in CSS pixels. */
export const MARK_SIZE = 52;

const SEED = 5;
/** Distance between the grains of the shape, and the size of one. */
const PITCH = 3;
const GRAIN = 2.34;
/** The triangle's rows are this many grains long, from its flat side to its point. */
const PLAY_COLUMNS = 7;
const PLAY_SHIFT = 1.5;
/** The bars: grains across one, grains down it, and its middle's distance from the centre. */
const BAR_COLUMNS = 2;
const BAR_ROWS = 7;
const BAR_OFFSET = 5.5;

const RING_GRAINS = 44;
const RING_GRAIN = 2;
const RING_RADIUS = 23;
const RING_AHEAD = 0.36;
const RING_BEHIND = 0.96;
/** How far a grain is thrown out while the shape changes. */
const THROW = 9;

const centred = (index: number, count: number): number => (index - (count - 1) / 2) * PITCH;

/** Both shapes, with every grain of one given a place in the other. */
function shapeGrains(): MarkGrain[] {
  const next = seededRandom(SEED);
  const play: [number, number][] = [];
  for (let column = 0; column < PLAY_COLUMNS; column++) {
    const rows = PLAY_COLUMNS - column;
    for (let row = 0; row < rows; row++)
      play.push([centred(column, PLAY_COLUMNS) + PLAY_SHIFT, centred(row, rows) * 1.12]);
  }
  const pause: [number, number][] = [];
  for (const side of [-1, 1])
    for (let column = 0; column < BAR_COLUMNS; column++)
      for (let row = 0; row < BAR_ROWS; row++)
        pause.push([side * BAR_OFFSET + centred(column, BAR_COLUMNS), centred(row, BAR_ROWS)]);
  const byColumn = (a: [number, number], b: [number, number]): number => a[0] - b[0] || a[1] - b[1];
  pause.sort(byColumn);
  return play.map(([playX, playY], i) => {
    const [pauseX, pauseY] = pause[Math.floor((i * pause.length) / play.length)];
    return { playX, playY, pauseX, pauseY, seed: next() };
  });
}

const SHAPE = shapeGrains();

function drawShape(context: CanvasRenderingContext2D, { morph, hover, now }: MarkPose): void {
  for (const { playX, playY, pauseX, pauseY, seed } of SHAPE) {
    const arrived = smoothstep(0, 1, clamp(morph * 1.5 - seed * 0.5));
    const away = Math.sin(arrived * Math.PI) * THROW;
    const angle = seed * TAU;
    const x = playX + (pauseX - playX) * arrived + Math.cos(angle) * away;
    const y = playY + (pauseY - playY) * arrived + Math.sin(angle) * away;
    // The same slow light that drifts over the portrait.
    const light = Math.sin(x * 0.22 + y * 0.12 - now * 0.003) * 0.09;
    context.fillStyle = grainColour(0.94 + light + hover * 0.2);
    context.fillRect(x - GRAIN / 2, y - GRAIN / 2, GRAIN, GRAIN);
  }
}

/** One grain for each stretch of the journey, lit once it has been passed. */
function drawRing(context: CanvasRenderingContext2D, { morph, total, now }: MarkPose): void {
  const reached = total * RING_GRAINS;
  for (let i = 0; i < RING_GRAINS; i++) {
    const angle = (i / RING_GRAINS) * TAU - TAU / 4;
    const lit = clamp(reached - i);
    const head = i === Math.floor(reached) ? morph * (0.6 + 0.4 * Math.sin(now * 0.006)) : 0;
    const brightness = RING_AHEAD + (RING_BEHIND - RING_AHEAD) * Math.max(lit, head);
    const size = RING_GRAIN + head;
    context.fillStyle = grainColour(brightness);
    context.fillRect(
      Math.cos(angle) * RING_RADIUS - size / 2,
      Math.sin(angle) * RING_RADIUS - size / 2,
      size,
      size,
    );
  }
}

/** Draws the play mark: grains that form a triangle or two bars, inside the journey's ring. */
export function drawPlayMark(
  context: CanvasRenderingContext2D,
  pose: MarkPose,
  pixelRatio: number,
): void {
  const middle = (MARK_SIZE / 2) * pixelRatio;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, middle, middle);
  context.clearRect(-MARK_SIZE / 2, -MARK_SIZE / 2, MARK_SIZE, MARK_SIZE);
  drawRing(context, pose);
  drawShape(context, pose);
}
