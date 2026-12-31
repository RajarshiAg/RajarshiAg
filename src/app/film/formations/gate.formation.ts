import type { Grain, GrainSeed } from '../../interfaces';
import type { Formation } from '../../types/formation';
import { TAU, gauss, mix, project, smoothstep } from '../math.film';

const MODEL_COUNT = 7;
const FIRST_DUE = 0.16;
const DUE_STEP = 0.105;
const LANE_HEIGHT = 0.48;
const RING_SHARE = 4;
const RING_RADIUS = 0.78;
const RING_TUBE = 0.09;
const RING_YAW = 0.42;
const RING_TICKS = 24;
const MODEL_RADIUS = 0.2;
const MODEL_YAW = 0.12;

/** When model `model` meets the ring. */
const dueAt = (model: number): number => FIRST_DUE + model * DUE_STEP;

/** Where a rejected model strikes the rim. */
const laneOf = (model: number): number => (model % 4 ? LANE_HEIGHT : -LANE_HEIGHT);

/** The ring's ticks, flaring as each model reaches it. */
function ringGlow(grain: Grain, angle: number, progress: number): number {
  let glow = 0.42 + 0.3 * (Math.sin(angle * RING_TICKS) > 0 ? 1 : 0);
  for (let model = 0; model < MODEL_COUNT; model++) {
    const since = progress - dueAt(model);
    if (since < -0.02) continue;
    const near = model % 2 ? 0.45 : grain.x < 0 ? gauss(grain.y, laneOf(model), 0.2) : 0;
    glow += near * smoothstep(-0.02, 0, since) * Math.exp(-Math.max(0, since) * 16);
  }
  return glow;
}

/** The evaluation ring the models meet. */
function placeRing(grain: Grain, seed: GrainSeed, progress: number): void {
  const angle = seed.a * TAU + progress * 2;
  const tubeAngle = seed.b * TAU;
  const radius = RING_RADIUS + Math.cos(tubeAngle) * RING_TUBE;
  grain.brightness = 1;
  project(
    grain,
    Math.sin(tubeAngle) * RING_TUBE,
    Math.sin(angle) * radius,
    Math.cos(angle) * radius,
    0,
    RING_YAW,
  );
  grain.brightness *= ringGlow(grain, angle, progress);
}

/** One grain of a model's sphere. `since` is negative until the model meets the ring. */
function placeSphere(
  grain: Grain,
  seed: GrainSeed,
  angle: number,
  since: number,
  centreX: number,
  centreY: number,
  radius: number,
  squash: number,
): void {
  const height = seed.a * 2 - 1;
  const girth = Math.sqrt(1 - height * height);
  project(
    grain,
    centreX + Math.cos(angle) * girth * radius * squash,
    centreY + (height * radius) / squash,
    Math.sin(angle) * girth * radius,
    0,
    MODEL_YAW,
  );
  if (since < 0) grain.brightness *= smoothstep(-1.1, -0.75, centreX);
}

/** How strongly the front of a model's sphere catches the light. */
function frontLight(seed: GrainSeed, angle: number): number {
  const height = seed.a * 2 - 1;
  const girth = Math.sqrt(1 - height * height);
  return Math.max(0, -Math.sin(angle) * girth);
}

/** The near rim hides a model that is still behind it. */
function hideBehindRim(grain: Grain, since: number): void {
  const rim = Math.hypot(grain.x / 0.41, grain.y / 0.87);
  if (since < 0.1 && grain.x < 0 && rim < 1 && Math.hypot(grain.x / 0.24, grain.y / 0.69) > 1) {
    grain.size = grain.brightness = 0;
  }
}

/** An evaluated model: goes through the ring and lines up. */
function placeEvaluated(
  grain: Grain,
  model: number,
  seed: GrainSeed,
  angle: number,
  since: number,
): void {
  const done = smoothstep(-0.1, 0.35, since);
  const rest = smoothstep(0.2, 1.1, since);
  const centreX = since < 0 ? since : Math.min(0.9, 1.04 * (1 - Math.exp(-since / 0.9)));
  const centreY = (model - 3) * 0.24 * rest;
  const radius = MODEL_RADIUS * (1 + (seed.c - 0.5) * 0.3 * (1 - done));
  const lit = frontLight(seed, angle);
  grain.brightness = mix(0.52 + lit * 0.35, 0.72 + 0.45 * lit, done);
  placeSphere(grain, seed, angle, since, centreX, centreY, radius, 1);
  hideBehindRim(grain, since);
}

/** A model without an evaluation: ricochets off the rim and breaks up. */
function placeRejected(
  grain: Grain,
  model: number,
  seed: GrainSeed,
  angle: number,
  since: number,
): void {
  const lane = laneOf(model);
  const up = Math.sign(lane);
  const after = Math.max(0, since);
  const centreX = since < 0 ? -0.55 + since : -0.55 - 0.45 * (1 - Math.exp(-after * 2.4));
  const centreY =
    since < 0 ? lane * smoothstep(-1, 0, since) : lane + up * 0.42 * (1 - Math.exp(-after * 1.3));
  const squash = 1 - 0.4 * gauss(since, 0.03, 0.1);
  const radius = MODEL_RADIUS * (1 + (seed.c - 0.5) * (0.7 + after * 1.1));
  grain.brightness =
    (0.36 + seed.d * 0.22 + 0.5 * gauss(since, 0.04, 0.12)) * smoothstep(1.7, 0.5, since);
  placeSphere(grain, seed, angle, since, centreX, centreY, radius, squash);
}

// Governance. Models without an evaluation ricochet off the rim and break up; evaluated ones go
// through and line up.
export const gate: Formation = (index, share, seed, progress, grain) => {
  grain.size = 1;
  if (index % RING_SHARE === 0) {
    placeRing(grain, seed, progress);
    return;
  }
  const model = index % MODEL_COUNT;
  const since = (progress - dueAt(model)) * 5;
  const angle = seed.b * TAU + progress * 5;
  if (model % 2 === 1) {
    placeEvaluated(grain, model, seed, angle, since);
  } else {
    placeRejected(grain, model, seed, angle, since);
  }
};
