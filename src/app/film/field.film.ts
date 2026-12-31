import type { PictureBox, ScenePicture } from '../interfaces';
import type { Grain } from '../interfaces/grain.interface';
import type { GrainSeed } from '../interfaces/grain-seed.interface';
import type { Shot } from '../interfaces/shot.interface';
import { clamp, smoothstep } from './math.film';
import { PHONE_BREAKPOINT, pictureBox } from './picture-box.film';
import { readPortrait } from './portrait.film';
import { seededRandom } from './random.film';
import { SCENE_PICTURES } from './scenes.film';

/** 8 x 8 ordered dither matrix. */
const BAYER = [
  0, 48, 12, 60, 3, 51, 15, 63, 32, 16, 44, 28, 35, 19, 47, 31, 8, 56, 4, 52, 11, 59, 7, 55, 40, 24,
  36, 20, 43, 27, 39, 23, 2, 50, 14, 62, 1, 49, 13, 61, 34, 18, 46, 30, 33, 17, 45, 29, 10, 58, 6,
  54, 9, 57, 5, 53, 42, 26, 38, 22, 41, 25, 37, 21,
];
/** The brightnesses a grain at rest can take. */
const LEVEL = [0, 0.33, 0.6, 0.8];
const SEED = 7;
const PHONE_GRAINS = 12000;
const DESKTOP_GRAINS = 25000;
/** The share of grains that build pictures; the rest stay in the background. */
const BUILT_SHARE = 0.54;
/** Squared reach, in pixels, of the pointer's light and of its push. */
const GLOW_REACH = 32000;
const PUSH_REACH = 12000;

/** Every grain on the stage: a grid cell each, with a place in every picture. */
export class Field {
  readonly count: number;
  /** x, y, size and brightness for each grain. */
  readonly data: Float32Array;

  private readonly columns: number;
  private readonly cell: number;
  private readonly phone: boolean;
  /** How many grains, by rank, take part in pictures. */
  private readonly built: number;
  private readonly tone: Float32Array;
  private readonly alpha: Float32Array;
  private readonly random: Float32Array;
  private readonly rank: Int32Array;
  private readonly threshold: Float32Array;

  // The parts of a frame that depend on a grain's column or row alone, worked out once each.
  private readonly driftDown: Float64Array;
  private readonly driftAcross: Float64Array;
  private readonly scatterColumn: Float64Array;
  private readonly scatterRow: Float64Array;

  // Scratch objects, reused so that a frame allocates nothing per grain.
  private readonly seed: GrainSeed = { a: 0, b: 0, c: 0, d: 0 };
  private readonly drawn: Grain = { x: 0, y: 0, size: 1, brightness: 0 };
  private readonly start: Grain = { x: 0, y: 0, size: 1, brightness: 0 };
  private readonly end: Grain = { x: 0, y: 0, size: 1, brightness: 0 };
  private readonly moving: Grain = { x: 0, y: 0, size: 1, brightness: 0 };

  constructor(
    private readonly width: number,
    private readonly height: number,
    image: HTMLImageElement | null,
    private readonly stageHeight = height,
  ) {
    this.phone = width < PHONE_BREAKPOINT;
    this.cell = Math.max(
      this.phone ? 5 : 6,
      Math.sqrt((width * height) / (this.phone ? PHONE_GRAINS : DESKTOP_GRAINS)),
    );
    this.columns = Math.ceil(width / this.cell);
    const rows = Math.ceil(height / this.cell);
    const count = (this.count = this.columns * rows);
    this.data = new Float32Array(count * 4);
    this.random = new Float32Array(count * 4);
    this.rank = new Int32Array(count);
    this.threshold = new Float32Array(count);
    this.driftDown = new Float64Array(this.columns);
    this.driftAcross = new Float64Array(rows);
    this.scatterColumn = new Float64Array(this.columns);
    this.scatterRow = new Float64Array(rows);
    this.shuffle();
    this.dither();
    this.built = Math.floor(count * BUILT_SHARE);
    const grid = { columns: this.columns, rows, cell: this.cell, phone: this.phone };
    const portrait = image ? readPortrait(image, grid) : null;
    this.tone = portrait?.tone ?? new Float32Array(count);
    this.alpha = portrait?.alpha ?? new Float32Array(count);
  }

  /** Draws each grain's seeds, then deals the grains out in a random order. */
  private shuffle(): void {
    const { count, random, rank } = this;
    const next = seededRandom(SEED);
    for (let i = 0; i < count * 4; i++) random[i] = next();
    for (let i = 0; i < count; i++) rank[i] = i;
    for (let i = count - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      const held = rank[i];
      rank[i] = rank[j];
      rank[j] = held;
    }
  }

  private dither(): void {
    for (let i = 0; i < this.count; i++) {
      const c = i % this.columns;
      const r = Math.floor(i / this.columns);
      this.threshold[i] =
        ((BAYER[(r % 8) * 8 + (c % 8)] + 0.5) / 64) * 0.82 + this.random[i * 4] * 0.18;
    }
  }

  /** Writes one frame into `data`. */
  compute(shot: Shot, now: number, wind: number, pointerX: number, pointerY: number): void {
    const { count, columns, cell, width, random, rank, data, built } = this;
    const { from, to, fromProgress, toProgress, travel } = shot;
    const fromPicture = SCENE_PICTURES[from];
    const toPicture = SCENE_PICTURES[to];
    const fromBox = pictureBox(from, width, this.stageHeight);
    const toBox = pictureBox(to, width, this.stageHeight);
    const { start, end, moving, drawn } = this;
    drawn.x = 0;
    drawn.y = 0;
    drawn.size = 1;
    drawn.brightness = 0;
    const time = now * 0.0013;
    const travelling = travel > 0 && travel < 1;
    this.prepareWave(time);
    if (travelling) this.prepareScatter(from);
    for (let i = 0; i < count; i++) {
      const order = rank[i];
      const i4 = i * 4;
      const column = i % columns;
      const row = (i / columns) | 0;
      const homeX = (column + 0.5) * cell;
      const homeY = (row + 0.5) * cell;
      const chance = random[i4 + 1];
      /** Background grains never leave their cell to build a picture. */
      const home = order >= built;
      const startsHome = home || !fromPicture.formation;
      const endsHome = home || !toPicture.formation;
      // Only a grain at rest shows this light, and it is the costliest part of the loop.
      const light =
        (startsHome && travel < 1) || (endsHome && travel > 0)
          ? this.wave(column, row, time) + this.glow(homeX - pointerX, homeY - pointerY)
          : 0;
      const arrived = travelling ? this.arrival(travel, homeX, homeY, random[i4]) : travel;
      this.rest(start, homeX, homeY);
      this.rest(end, homeX, homeY);
      if (arrived < 1) {
        if (startsHome) start.brightness = this.homeTone(i, light, fromPicture, homeX, homeY);
        else this.build(start, fromPicture, fromBox, fromProgress, i, order);
      }
      if (arrived > 0) {
        if (endsHome) end.brightness = this.homeTone(i, light, toPicture, homeX, homeY);
        else this.build(end, toPicture, toBox, toProgress, i, order);
      }
      moving.x = start.x + (end.x - start.x) * arrived;
      moving.y = start.y + (end.y - start.y) * arrived;
      moving.size = start.size + (end.size - start.size) * arrived;
      moving.brightness = start.brightness + (end.brightness - start.brightness) * arrived;
      if (arrived > 0 && arrived < 1 && !(home && fromPicture.formation && toPicture.formation))
        this.scatter(moving, arrived, column, row, chance);
      if (!home || (!fromPicture.formation && arrived < 1)) {
        moving.y += wind * (chance - 0.3) * (fromPicture.formation || arrived > 0 ? 34 : 10);
        if (!startsHome) this.push(moving, pointerX, pointerY);
      }
      data[i4] = moving.x;
      data[i4 + 1] = moving.y;
      data[i4 + 2] = moving.size * (cell - 1);
      data[i4 + 3] = moving.brightness;
    }
  }

  /**
   * How far along its way a grain is, 0..1. Grains leave one after another: left to right,
   * bottom to top, with some scatter.
   */
  private arrival(travel: number, homeX: number, homeY: number, chance: number): number {
    const delay = (homeX / this.width) * 0.34 + chance * 0.3 + (1 - homeY / this.height) * 0.12;
    return smoothstep(0, 1, clamp((travel * 1.76 - delay) / 1));
  }

  private prepareWave(time: number): void {
    const { driftDown, driftAcross } = this;
    for (let row = 0; row < driftAcross.length; row++)
      driftAcross[row] = 6 * Math.sin(row * 0.08 + time * 0.6);
    for (let column = 0; column < driftDown.length; column++)
      driftDown[column] = 6 * Math.cos(column * 0.09 - time * 0.5);
  }

  private prepareScatter(from: number): void {
    const { scatterColumn, scatterRow, cell } = this;
    for (let column = 0; column < scatterColumn.length; column++)
      scatterColumn[column] = 2.4 * Math.sin((column + 0.5) * cell * 0.0042 + from);
    for (let row = 0; row < scatterRow.length; row++)
      scatterRow[row] = 2.4 * Math.cos((row + 0.5) * cell * 0.005 - from);
  }

  /** The slow wave of light that drifts over the grains at rest. */
  private wave(column: number, row: number, time: number): number {
    const across = column + this.driftAcross[row];
    const down = row + this.driftDown[column];
    return (
      ((Math.sin(across * 0.09 + time * 0.9) +
        Math.sin(down * 0.11 - time * 0.7) +
        Math.sin((across + down) * 0.06 + time * 0.5)) /
        3) *
        0.5 +
      0.12
    );
  }

  /** The pointer's light, at an offset from it. */
  private glow(dx: number, dy: number): number {
    const distance = dx * dx + dy * dy;
    return distance < GLOW_REACH ? 0.34 * (1 - distance / GLOW_REACH) ** 2 : 0;
  }

  /** A grain in its own grid cell, unlit. */
  private rest(grain: Grain, x: number, y: number): void {
    grain.x = x;
    grain.y = y;
    grain.size = 1;
    grain.brightness = 0;
  }

  /** Puts grain `i`, of rank `order`, at its place in a picture, in stage pixels. */
  private build(
    grain: Grain,
    picture: ScenePicture,
    box: PictureBox,
    progress: number,
    i: number,
    order: number,
  ): void {
    const { random, seed, drawn } = this;
    const i4 = i * 4;
    seed.a = random[i4];
    seed.b = random[i4 + 1];
    seed.c = random[i4 + 2];
    seed.d = random[i4 + 3];
    picture.formation?.(order, order / this.built, seed, progress, drawn);
    grain.x = box.centreX + drawn.x * box.scale;
    grain.y = box.centreY + drawn.y * box.scale;
    grain.size = drawn.size;
    grain.brightness = drawn.brightness;
  }

  /** Throws a grain off its straight path while it travels between pictures. */
  private scatter(
    grain: Grain,
    arrived: number,
    column: number,
    row: number,
    chance: number,
  ): void {
    const lift = Math.sin(arrived * Math.PI);
    const angle = this.scatterColumn[column] + this.scatterRow[row] + chance * 1.3;
    grain.x += Math.cos(angle) * lift * this.width * 0.12;
    grain.y += Math.sin(angle) * lift * this.height * 0.17;
    grain.brightness += lift * 0.12;
    grain.size *= 1 - lift * 0.15;
  }

  /** Parts the grains around the pointer and lights them. */
  private push(grain: Grain, pointerX: number, pointerY: number): void {
    const dx = grain.x - pointerX;
    const dy = grain.y - pointerY;
    const distance = dx * dx + dy * dy;
    if (distance < PUSH_REACH) {
      const force = (1 - distance / PUSH_REACH) ** 2 * 0.5;
      grain.x += dx * force;
      grain.y += dy * force;
      grain.brightness += force * 0.4;
    }
  }

  /** The level of a grain at rest: dim near the text, or part of the portrait. */
  private homeTone(
    i: number,
    wave: number,
    picture: ScenePicture,
    homeX: number,
    homeY: number,
  ): number {
    const { width, height, phone } = this;
    let tone = wave;
    if (picture.formation) {
      const text = phone
        ? homeY / height
        : picture.side
          ? picture.side > 0
            ? 1 - homeX / width
            : homeX / width
          : 0.4;
      tone = wave * (0.62 - 0.66 * smoothstep(0.3, 0.62, text));
    } else {
      const cover = this.alpha[i];
      tone =
        wave *
          (1 - cover) *
          (phone
            ? 1 - 0.8 * smoothstep(0.5, 0.75, homeY / height)
            : 1 - 0.35 * smoothstep(0.5, 0.1, homeX / width)) +
        (this.tone[i] + (wave - 0.1) * 0.13) * cover;
    }
    return LEVEL[clamp(Math.floor(tone * 3 + this.threshold[i]), 0, 3)];
  }
}
