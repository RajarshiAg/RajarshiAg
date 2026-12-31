import type { WalkerPose } from '../interfaces/walker-pose.interface';
import { TAU, clamp, smoothstep } from './math.film';
import { grainColour } from './ramp.film';

// A figure made of grains who walks the reader through the page. All lengths are in CSS
// pixels from the middle of the mark, and angles are from straight down, forwards positive.

/** Width and height of the mark. */
export const WALKER_SIZE = 52;

const GRAIN = 2.1;
const PITCH = 2.35;

const HEAD_Y = -11;
const SHOULDER_Y = -5.5;
const HIP_Y = 2.5;
const THIGH = 5.4;
const SHIN = 6;
const UPPER_ARM = 4.2;
const FOREARM = 4.6;

/** Radians of the walk per millisecond: about one step every half second. */
const STEP_RATE = 0.0064;
const LEG_SWING = 0.62;
const KNEE_BEND = 1;
const ARM_SWING = 0.6;
const ELBOW_BEND = 0.5;
const BOB = 1.1;
const LEAN = 0.1;

/** Standing still, the figure waves for this long, once in each period. */
const WAVE_PERIOD_MS = 4600;
const WAVE_MS = 1700;
const UPPER_UP = 1.9;
const FORE_UP = 2.75;
const WAVE_SWING = 0.4;

/** How the figure stands: how far its limbs are set apart, and their angle. */
const HIP_HALF = 1.3;
const SHOULDER_HALF = 2.6;
const STANCE = 0.22;
const ARM_STANCE = 0.38;

const NEAR = 0.98;
const FAR = 0.56;

const GROUND_Y = 15.6;
const GROUND_HALF = 12;
const GROUND_GRAINS = 4;
/** Pixels the ground passes under the figure per millisecond. */
const GROUND_RATE = 0.022;

const RING_GRAINS = 44;
const RING_GRAIN = 2;
const RING_RADIUS = 23;
const RING_AHEAD = 0.36;
const RING_BEHIND = 0.96;

function grain(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  brightness: number,
  size = GRAIN,
): void {
  context.fillStyle = grainColour(brightness);
  context.fillRect(x - size / 2, y - size / 2, size, size);
}

/** Two bones and the joint between them, as a line of grains. */
function limb(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  bones: readonly [length: number, angle: number][],
  brightness: number,
): void {
  for (const [length, angle] of bones) {
    const steps = Math.round(length / PITCH);
    const endX = x + Math.sin(angle) * length;
    const endY = y + Math.cos(angle) * length;
    for (let i = 1; i <= steps; i++)
      grain(context, x + ((endX - x) * i) / steps, y + ((endY - y) * i) / steps, brightness);
    x = endX;
    y = endY;
  }
}

function drawFigure(context: CanvasRenderingContext2D, { stride, hover, now }: WalkerPose): void {
  const phase = now * STEP_RATE;
  const lit = hover * 0.17;
  const bob = -Math.abs(Math.cos(phase)) * BOB * stride;
  const lean = (y: number): number => (HIP_Y - y) * LEAN * stride;

  const still = 1 - stride;

  /** `side` is which way the limb stands out while the figure faces the reader. */
  const leg = (at: number, side: number, brightness: number): void => {
    const stance = side * STANCE * still;
    const thigh = Math.sin(at) * LEG_SWING * stride + stance;
    const knee = Math.max(0, Math.cos(at)) * KNEE_BEND * stride;
    const x = side * HIP_HALF * still;
    limb(
      context,
      x,
      HIP_Y + bob,
      [
        [THIGH, thigh],
        [SHIN, thigh - knee],
      ],
      brightness,
    );
  };
  const arm = (at: number, side: number, raise: number, brightness: number): void => {
    const swing = Math.sin(at) * ARM_SWING * stride + side * ARM_STANCE * still;
    const upper = swing + (UPPER_UP - swing) * raise;
    const down = swing + ELBOW_BEND * stride;
    const up = FORE_UP + Math.sin(now * 0.014) * WAVE_SWING;
    const x = lean(SHOULDER_Y) + side * SHOULDER_HALF * still;
    const fore = down + (up - down) * raise;
    limb(
      context,
      x,
      SHOULDER_Y + bob,
      [
        [UPPER_ARM, upper],
        [FOREARM, fore],
      ],
      brightness,
    );
  };

  const waving = (now % WAVE_PERIOD_MS) / WAVE_MS;
  const raise = still * smoothstep(0, 0.18, waving) * smoothstep(1, 0.8, waving);
  const far = FAR + (NEAR - FAR) * still + lit;
  arm(phase, -1, 0, far);
  leg(phase + Math.PI, -1, far);
  leg(phase, 1, NEAR + lit);
  for (let y = SHOULDER_Y; y <= HIP_Y; y += PITCH)
    for (const side of [-0.5, 0.5])
      grain(context, side * PITCH + lean(y), y + bob, NEAR - 0.1 + lit);
  arm(phase + Math.PI, 1, raise, NEAR + lit);
  for (const row of [-1, 0, 1])
    for (const column of [-1, 0, 1])
      grain(context, column * PITCH + lean(HEAD_Y), HEAD_Y + row * PITCH + bob, NEAR + 0.08 + lit);
}

/** Dust passing under the feet, which shows at a glance that the figure is on its way. */
function drawGround(context: CanvasRenderingContext2D, { stride, now }: WalkerPose): void {
  if (!stride) return;
  const length = GROUND_HALF * 2;
  for (let i = 0; i < GROUND_GRAINS; i++) {
    const passed = (now * GROUND_RATE + (i * length) / GROUND_GRAINS) % length;
    const x = GROUND_HALF - passed;
    grain(context, x, GROUND_Y, 0.6 * stride * (1 - Math.abs(x) / GROUND_HALF) + 0.1, RING_GRAIN);
  }
}

/** The road: one grain for each stretch of the journey, lit once it has been walked. */
function drawRoad(context: CanvasRenderingContext2D, { stride, total, now }: WalkerPose): void {
  const reached = total * RING_GRAINS;
  for (let i = 0; i < RING_GRAINS; i++) {
    const angle = (i / RING_GRAINS) * TAU - TAU / 4;
    const head = i === Math.floor(reached) ? stride * (0.6 + 0.4 * Math.sin(now * 0.006)) : 0;
    const lit = Math.max(clamp(reached - i), head);
    grain(
      context,
      Math.cos(angle) * RING_RADIUS,
      Math.sin(angle) * RING_RADIUS,
      RING_AHEAD + (RING_BEHIND - RING_AHEAD) * lit,
      RING_GRAIN + head,
    );
  }
}

export function drawWalker(
  context: CanvasRenderingContext2D,
  pose: WalkerPose,
  pixelRatio: number,
): void {
  const half = WALKER_SIZE / 2;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, half * pixelRatio, half * pixelRatio);
  context.clearRect(-half, -half, WALKER_SIZE, WALKER_SIZE);
  drawRoad(context, pose);
  drawGround(context, pose);
  drawFigure(context, pose);
}
