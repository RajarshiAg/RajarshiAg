import type { Grain, PicturePose } from '../interfaces';
import type { FilmPointer } from '../interfaces/film-pointer.interface';
import type { FineFrame } from '../interfaces/fine-frame.interface';
import { TAU, clamp } from './math.film';
import { buildGrain, pushGrain } from './picture-grain.film';
import { seededRandom } from './random.film';

const SEED = 11;
/** How far a grain is thrown off its straight path, as a share of the stage. */
const THROW_X = 0.12;
const THROW_Y = 0.17;

/**
 * The small grains that give pictures their detail. Between two pictures they fly from one to
 * the other. On the landing picture they lie unlit in the grid.
 *
 * Working out a grain's place in a picture is the costly part, so a slow device does it for a
 * share of the grains each frame, in turns. The flight between two places is cheap and every
 * grain takes it every frame.
 */
export class FineGrains {
  private readonly seeds: Float32Array;
  /** x and y of each grain's home, and how long it waits before it leaves for the next picture. */
  private readonly homes: Float32Array;
  private readonly delays: Float32Array;
  /** The way each grain is thrown in flight. */
  private readonly throws: Float32Array;
  /** x, y, size and brightness of each grain in the picture it leaves and the one it goes to. */
  private readonly from: Float32Array;
  private readonly to: Float32Array;
  private readonly grain: Grain = { x: 0, y: 0, size: 1, brightness: 0 };

  /** Writes into `data`, four numbers a grain. `orders` are the grains' ranks among all `built`. */
  constructor(
    private readonly data: Float32Array,
    private readonly orders: Int32Array,
    private readonly built: number,
    width: number,
    height: number,
  ) {
    const count = orders.length;
    const next = seededRandom(SEED);
    this.seeds = Float32Array.from({ length: count * 4 }, next);
    this.homes = new Float32Array(count * 2);
    this.delays = new Float32Array(count);
    this.throws = new Float32Array(count * 2);
    this.from = new Float32Array(count * 4);
    this.to = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      const across = next();
      const down = next();
      this.homes[i * 2] = across * width;
      this.homes[i * 2 + 1] = down * height;
      this.delays[i] = across * 0.34 + this.seeds[i * 4] * 0.3 + (1 - down) * 0.12;
      // Neighbours are thrown much the same way, so they travel in streams.
      const angle = (Math.sin(across * TAU) + Math.cos(down * TAU)) * 2.4 + next() * 1.3;
      this.throws[i * 2] = Math.cos(angle) * width * THROW_X;
      this.throws[i * 2 + 1] = Math.sin(angle) * height * THROW_Y;
    }
  }

  /** Writes one frame. Of every `stride` grains only one, the `turn`th, finds its place anew. */
  compute(frame: FineFrame, pointer: FilmPointer, stride: number, turn: number): void {
    const { from, to, travel } = frame;
    if (!from.picture.formation && !to.picture.formation) this.hide();
    else if (travel <= 0) this.settle(from, frame, pointer, stride, turn);
    else if (travel >= 1) this.settle(to, frame, pointer, stride, turn);
    else {
      this.place(this.from, from, to, stride, turn);
      this.place(this.to, to, from, stride, turn);
      this.fly(frame, pointer);
    }
  }

  private hide(): void {
    for (let at = 3; at < this.data.length; at += 4) this.data[at] = 0;
  }

  /** Grains standing in one picture. */
  private settle(
    pose: PicturePose,
    frame: FineFrame,
    pointer: FilmPointer,
    stride: number,
    turn: number,
  ): void {
    const { data, orders, seeds, built, grain } = this;
    for (let i = turn; i < orders.length; i += stride) {
      const at = i * 4;
      buildGrain(grain, pose, orders[i], built, seeds, at);
      grain.y += frame.sway * (seeds[at + 1] - 0.3);
      pushGrain(grain, pointer);
      data[at] = grain.x;
      data[at + 1] = grain.y;
      data[at + 2] = grain.size;
      data[at + 3] = grain.brightness;
    }
  }

  /** Finds the grains' places in one picture of a flight. `other` is the picture at its far end. */
  private place(
    places: Float32Array,
    pose: PicturePose,
    other: PicturePose,
    stride: number,
    turn: number,
  ): void {
    const { orders, seeds, homes, built, grain } = this;
    const source = pose.picture.formation ? pose : other;
    for (let i = turn; i < orders.length; i += stride) {
      const at = i * 4;
      buildGrain(grain, source, orders[i], built, seeds, at);
      const home = source !== pose;
      places[at] = home ? homes[i * 2] : grain.x;
      places[at + 1] = home ? homes[i * 2 + 1] : grain.y;
      places[at + 2] = grain.size;
      places[at + 3] = home ? 0 : grain.brightness;
    }
  }

  /** Grains on their way. They leave one after another: left to right, bottom to top. */
  private fly({ travel, sway }: FineFrame, pointer: FilmPointer): void {
    const { data, from, to, delays, throws, seeds, grain } = this;
    for (let i = 0; i < delays.length; i++) {
      const at = i * 4;
      const time = clamp(travel * 1.76 - delays[i]);
      const arrived = time * time * (3 - 2 * time);
      const lift = 4 * arrived * (1 - arrived);
      grain.x = from[at] + (to[at] - from[at]) * arrived + throws[i * 2] * lift;
      grain.y =
        from[at + 1] +
        (to[at + 1] - from[at + 1]) * arrived +
        throws[i * 2 + 1] * lift +
        sway * (seeds[at + 1] - 0.3);
      grain.brightness = from[at + 3] + (to[at + 3] - from[at + 3]) * arrived + lift * 0.12;
      pushGrain(grain, pointer);
      data[at] = grain.x;
      data[at + 1] = grain.y;
      data[at + 2] = from[at + 2] + (to[at + 2] - from[at + 2]) * arrived;
      data[at + 3] = grain.brightness;
    }
  }
}
