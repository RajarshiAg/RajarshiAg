import type { PictureBox, PicturePose, ScenePicture } from '../interfaces';
import type { FilmPointer } from '../interfaces/film-pointer.interface';
import type { Grain } from '../interfaces/grain.interface';
import type { PortraitTones } from '../interfaces/portrait-tones.interface';
import type { Shot } from '../interfaces/shot.interface';
import { FineGrains } from './fine-grains.film';
import { BAYER, HERO_LOOK, heroBrightness, heroDither } from './hero-look.film';
import { clamp, smoothstep } from './math.film';
import { PHONE_BREAKPOINT, pictureBox } from './picture-box.film';
import { buildGrain, pushGrain } from './picture-grain.film';
import { readPortrait } from './portrait.film';
import { seededRandom } from './random.film';

/** The brightnesses a grain at rest can take. */
const LEVEL = [0, 0.33, 0.6, 0.8];
const SEED = 7;
/** Grains that build a picture. Most are fine ones, which show only in pictures. */
const PHONE_GRAINS = 24000;
const DESKTOP_GRAINS = 36000;
/** Size in pixels of a phone's background grains, close to its picture grains. */
const PHONE_DUST = 2;
/** How far fast scrolling blows a picture's grains about, in units of the picture's scale.
 *  A small picture has to hold its shape better to stay readable. */
const SWAY = 0.06;
const PHONE_SWAY = 0.03;
/** The same for the landing picture, in pixels at the usual grain size. */
const HERO_SWAY = 10;
/** Wind too weak to move a grain by a visible amount. */
const CALM_WIND = 0.01;
/** On a very large screen the cells grow rather than pass this many. */
const MOST_CELLS = 140000;
/** The share of grid cells that help build pictures; the rest stay in the background. */
const BUILT_SHARE = 0.54;
const PHONE_BUILT_SHARE = 0.8;
/** How strongly the drifting light shows behind a chapter's picture. */
const BACKGROUND_LIGHT = 0.62;
const PHONE_BACKGROUND_LIGHT = 0.45;
/** Squared reach, in pixels, of the pointer's light. */
const GLOW_REACH = 32000;

/**
 * Every grain on the stage. The first `cells` fill a grid, which is the landing picture and
 * the background. The fine grains come after them.
 */
export class Field {
  readonly count: number;
  /** x, y, size and brightness for each grain. */
  readonly data: Float32Array;

  private readonly cells: number;
  private readonly columns: number;
  private readonly cell: number;
  private readonly phone: boolean;
  /** Size in pixels of a background grain behind a chapter's picture. */
  private readonly dust: number;
  /** How many grains, by rank, take part in pictures. */
  private readonly built: number;
  /** Grains of this rank and above show only on the landing picture. */
  private readonly shown: number;
  /** Size of a grain against the usual one. */
  private readonly grainScale: number;
  /** The drifting light is worked out once for a block of this many cells each way, so it
   *  looks and costs the same however fine the grains are. */
  private readonly block: number;
  private readonly blockColumns: number;
  private readonly waves: Float64Array | null;
  private readonly fine: FineGrains;
  /** Which share of the picture grains the next frame moves, and the frames since anything changed. */
  private turn = 0;
  private still = 0;
  private last = '';
  private lastFrom = -1;
  private lastTo = -1;
  private readonly portrait: PortraitTones;
  private readonly heroDither: Float32Array;
  private readonly random: Float32Array;
  private readonly rank: Int32Array;
  private readonly threshold: Float32Array;

  // The parts of a frame that depend on a grain's column or row alone, worked out once each.
  private readonly driftDown: Float64Array;
  private readonly driftAcross: Float64Array;
  private readonly scatterColumn: Float64Array;
  private readonly scatterRow: Float64Array;

  // Scratch objects, reused so that a frame allocates nothing per grain.
  private readonly start: Grain = { x: 0, y: 0, size: 1, brightness: 0 };
  private readonly end: Grain = { x: 0, y: 0, size: 1, brightness: 0 };
  private readonly moving: Grain = { x: 0, y: 0, size: 1, brightness: 0 };

  constructor(
    private readonly pictures: readonly ScenePicture[],
    private readonly width: number,
    private readonly height: number,
    image: HTMLImageElement | null,
    private readonly stageHeight = height,
    private readonly textTops: readonly number[] = [],
  ) {
    this.phone = width < PHONE_BREAKPOINT;
    const grain = this.phone ? HERO_LOOK.phoneCellSize : HERO_LOOK.cellSize;
    this.cell = Math.max(grain, Math.sqrt((width * height) / MOST_CELLS));
    this.grainScale = grain / HERO_LOOK.cellSize;
    this.block = Math.round(1 / this.grainScale);
    this.dust = this.phone ? PHONE_DUST : this.cell / 2;
    this.columns = Math.ceil(width / this.cell);
    const rows = Math.ceil(height / this.cell);
    const cells = (this.cells = this.columns * rows);
    const share = this.phone ? PHONE_BUILT_SHARE : BUILT_SHARE;
    const most = this.phone ? PHONE_GRAINS : cells;
    const builders = Math.min(most, Math.floor(cells * share));
    // Finer cells must not crowd the background behind a picture.
    const background = Math.ceil(cells * (1 - share) * this.grainScale ** 2);
    this.built = Math.max(builders, this.phone ? PHONE_GRAINS : DESKTOP_GRAINS);
    this.shown = this.built + background;
    const count = (this.count = cells + this.built - builders);
    this.data = new Float32Array(count * 4);
    this.random = new Float32Array(cells * 4);
    this.rank = new Int32Array(cells);
    this.threshold = new Float32Array(cells);
    this.blockColumns = Math.ceil(this.columns / this.block);
    this.driftDown = new Float64Array(this.blockColumns);
    this.driftAcross = new Float64Array(Math.ceil(rows / this.block));
    this.waves =
      this.block > 1 ? new Float64Array(this.driftDown.length * this.driftAcross.length) : null;
    this.scatterColumn = new Float64Array(this.columns);
    this.scatterRow = new Float64Array(rows);
    const fineData = this.data.subarray(cells * 4);
    this.fine = new FineGrains(fineData, this.deal(builders), this.built, width, height);
    this.dither();
    const pictureRows = Math.ceil((stageHeight - HERO_LOOK.footer) / this.cell);
    const read = image
      ? readPortrait(image, { columns: this.columns, rows, width, pictureRows })
      : null;
    this.portrait = read ?? { tone: new Float32Array(cells), cover: new Float32Array(cells) };
    this.heroDither = heroDither(this.columns, cells, this.portrait.cover);
  }

  /**
   * Draws each cell's seeds, then ranks the grains in a random order. The first `built` ranks
   * go to the grid's `builders` and to the fine grains, whose ranks are returned.
   */
  private deal(builders: number): Int32Array {
    const { cells, built, random, rank } = this;
    const next = seededRandom(SEED);
    const shuffled = (length: number): Int32Array => {
      const order = Int32Array.from({ length }, (_, i) => i);
      for (let i = length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        const held = order[i];
        order[i] = order[j];
        order[j] = held;
      }
      return order;
    };
    for (let i = 0; i < cells * 4; i++) random[i] = next();
    const grid = shuffled(cells);
    const order = shuffled(built);
    for (let i = 0; i < cells; i++)
      rank[i] = grid[i] < builders ? order[grid[i]] : built + grid[i] - builders;
    return order.subarray(builders);
  }

  private dither(): void {
    for (let i = 0; i < this.cells; i++) {
      const c = i % this.columns;
      const r = Math.floor(i / this.columns);
      this.threshold[i] =
        ((BAYER[(r % 8) * 8 + (c % 8)] + 0.5) / 64) * 0.82 + this.random[i * 4] * 0.18;
    }
  }

  /**
   * Writes one frame into `data`. With `stride` above 1 the grains of a picture
   * move in that many turns, for a device that cannot move them all in time. Returns the
   * share of them that moved.
   */
  compute(shot: Shot, now: number, wind: number, pointer: FilmPointer, turns = 1): number {
    const { cells, columns, cell, width, random, rank, data, built } = this;
    const { from, to, fromProgress, toProgress, travel } = shot;
    const fromPicture = this.pictures[from];
    const toPicture = this.pictures[to];
    const fromBox = pictureBox(fromPicture.side, width, this.stageHeight, this.textTops[from]);
    const toBox = pictureBox(toPicture.side, width, this.stageHeight, this.textTops[to]);
    const leaving: PicturePose = { picture: fromPicture, box: fromBox, progress: fromProgress };
    const arriving: PicturePose = { picture: toPicture, box: toBox, progress: toProgress };
    const { start, end, moving } = this;
    const time = now * 0.0013;
    const sway = wind * toBox.scale * (this.phone ? PHONE_SWAY : SWAY);
    const travelling = travel > 0 && travel < 1;
    this.prepareWave(time);
    if (travelling) this.prepareScatter(from);
    // Grains waiting for their turn would still show the pictures of the change before.
    const stride = from === this.lastFrom && to === this.lastTo ? turns : 1;
    this.lastFrom = from;
    this.lastTo = to;
    const moves = this.changed(shot, wind, pointer, turns);
    const turn = (this.turn = (this.turn + 1) % stride);
    if (moves)
      this.fine.compute({ from: leaving, to: arriving, travel, sway }, pointer, stride, turn);
    if (!fromPicture.formation && travel <= 0) {
      this.landing(time, wind, pointer);
      return moves ? 1 : 0;
    }
    const pictures = !!fromPicture.formation && !!toPicture.formation;
    for (let i = 0; i < cells; i++) {
      const order = rank[i];
      if ((pictures ? order < built : travelling) && (!moves || i % stride !== turn)) continue;
      const i4 = i * 4;
      if (pictures && order >= this.shown) {
        data.fill(0, i4, i4 + 4);
        continue;
      }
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
      const lit = (startsHome && travel < 1) || (endsHome && travel > 0);
      const wave = lit ? this.wave(column, row, time) : 0;
      const arrived = travelling ? this.arrival(travel, homeX, homeY, random[i4]) : travel;
      this.rest(start, homeX, homeY, fromPicture);
      this.rest(end, homeX, homeY, toPicture);
      if (arrived < 1) {
        if (startsHome)
          start.brightness = this.homeTone(
            i,
            order,
            wave,
            fromPicture,
            fromBox,
            homeX,
            homeY,
            pointer,
          );
        else buildGrain(start, leaving, order, built, random, i4);
      }
      if (arrived > 0) {
        if (endsHome)
          end.brightness = this.homeTone(i, order, wave, toPicture, toBox, homeX, homeY, pointer);
        else buildGrain(end, arriving, order, built, random, i4);
      }
      moving.x = start.x + (end.x - start.x) * arrived;
      moving.y = start.y + (end.y - start.y) * arrived;
      moving.size = start.size + (end.size - start.size) * arrived;
      moving.brightness = start.brightness + (end.brightness - start.brightness) * arrived;
      if (arrived > 0 && arrived < 1 && !(home && fromPicture.formation && toPicture.formation))
        this.scatter(moving, arrived, column, row, chance);
      if (!home || (!fromPicture.formation && arrived < 1)) {
        moving.y +=
          (chance - 0.3) *
          (fromPicture.formation || arrived > 0 ? sway : wind * HERO_SWAY * this.grainScale);
        if (!startsHome) pushGrain(moving, pointer);
      }
      data[i4] = moving.x;
      data[i4 + 1] = moving.y;
      data[i4 + 2] = moving.size;
      data[i4 + 3] = moving.brightness;
    }
    return moves ? 1 / stride : 0;
  }

  /** The landing picture at rest: every grain in its cell, moved only by the wind. */
  private landing(time: number, wind: number, pointer: FilmPointer): void {
    const { cells, columns, cell, random, data, portrait } = this;
    const sway = wind * HERO_SWAY * this.grainScale;
    for (let i = 0; i < cells; i++) {
      const i4 = i * 4;
      const column = i % columns;
      const row = (i / columns) | 0;
      const x = (column + 0.5) * cell;
      const y = (row + 0.5) * cell;
      const light = this.heroLight(x - pointer.lightX, y - pointer.lightY);
      const wave = this.wave(column, row, time);
      data[i4] = x;
      data[i4 + 1] = y + (random[i4 + 1] - 0.3) * sway;
      data[i4 + 2] = cell;
      data[i4 + 3] = heroBrightness(portrait, this.heroDither, i, wave, light);
    }
  }

  /** Whether the picture's grains still have somewhere to go since the last frames. */
  private changed(shot: Shot, wind: number, pointer: FilmPointer, stride: number): boolean {
    const { from, to, fromProgress, toProgress, travel } = shot;
    const key = [from, to, fromProgress, toProgress, travel, pointer.x, pointer.y].join();
    this.still = key === this.last && Math.abs(wind) < CALM_WIND ? this.still + 1 : 0;
    this.last = key;
    return this.still < stride;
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
    const { driftDown, driftAcross, waves, blockColumns } = this;
    for (let row = 0; row < driftAcross.length; row++)
      driftAcross[row] = 6 * Math.sin(row * 0.08 + time * 0.6);
    for (let column = 0; column < driftDown.length; column++)
      driftDown[column] = 6 * Math.cos(column * 0.09 - time * 0.5);
    if (!waves) return;
    for (let i = 0; i < waves.length; i++)
      waves[i] = this.drift(i % blockColumns, (i / blockColumns) | 0, time);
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
    const { waves, block } = this;
    if (!waves) return this.drift(column, row, time);
    return waves[((row / block) | 0) * this.blockColumns + ((column / block) | 0)];
  }

  private drift(column: number, row: number, time: number): number {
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

  /** A grain in its own grid cell, unlit. The landing picture is solid; others show the grid. */
  private rest(grain: Grain, x: number, y: number, picture: ScenePicture): void {
    grain.x = x;
    grain.y = y;
    grain.size = picture.formation ? this.dust : this.cell;
    grain.brightness = 0;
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

  /** The pointer's light on the landing picture, which trails behind it. */
  private heroLight(dx: number, dy: number): number {
    const distance = (dx * dx + dy * dy) / (this.cell * this.cell);
    return distance < HERO_LOOK.pointerReach
      ? (1 - distance / HERO_LOOK.pointerReach) * HERO_LOOK.pointerLight
      : 0;
  }

  /** How close a grain is to a phone's text, on the scale `homeTone` fades by. */
  private phoneText(homeY: number, { textTop }: PictureBox): number {
    return textTop ? (homeY / textTop) * 0.64 : homeY / this.height;
  }

  /** The level of a grain at rest: part of the landing picture, or dim near the text. */
  private homeTone(
    i: number,
    order: number,
    wave: number,
    picture: ScenePicture,
    box: PictureBox,
    homeX: number,
    homeY: number,
    pointer: FilmPointer,
  ): number {
    if (!picture.formation) {
      const light = this.heroLight(homeX - pointer.lightX, homeY - pointer.lightY);
      return heroBrightness(this.portrait, this.heroDither, i, wave, light);
    }
    if (order < this.built || order >= this.shown) return 0;
    const { width, phone } = this;
    const text = phone
      ? this.phoneText(homeY, box)
      : picture.side
        ? picture.side > 0
          ? 1 - homeX / width
          : homeX / width
        : 0.4;
    const light = phone ? PHONE_BACKGROUND_LIGHT : BACKGROUND_LIGHT;
    const glow = this.glow(homeX - pointer.x, homeY - pointer.y);
    const strength = light - 0.66 * smoothstep(0.3, 0.62, text);
    // Below zero the dark half of the wave would light up again, right behind the text.
    const tone = (wave + glow) * (phone ? Math.max(0, strength) : strength);
    return LEVEL[clamp(Math.floor(tone * 3 + this.threshold[i]), 0, 3)];
  }
}
