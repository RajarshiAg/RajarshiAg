import type { Grain } from '../../interfaces/grain.interface';
import type { Formation } from '../../types/formation';
import { fract, gauss, hash, mix, project, smoothstep } from '../math.film';

// Speech research. A voice streams in as a solid, turned like wood on a
// lathe. Its leading end comes apart into sounds, and each one drops into a line.

const START_X = -0.98;
const CUT_X = -0.3;
const SLICE_WIDTH = 0.2;
const FIRST_RELEASE = 0.05;
const RELEASE_STEP = 0.027;
const ROWS = 4;
const PER_ROW = 6;
const VOICE_Y = -0.5;
const VOICE_YAW = 0.3;
const STREAM_LENGTH = 1.75;
/** Where every line of sounds starts. */
const LINE_MARGIN = -0.98;
const BLOCK_HEIGHT = 0.14;
const BLOCK_DEPTH = 0.12;

/** Where a grain stands while its slice is still part of the voice. */
const inVoice: Grain = { x: 0, y: 0, size: 1, brightness: 1 };

/** The radius of the voice at distance `s` along the sound. */
const voiceAmp = (s: number): number =>
  0.09 +
  0.33 * Math.abs(Math.sin(s * 3.1)) ** 1.4 * (0.62 + 0.38 * Math.sin(s * 1.27 + 1)) +
  0.022 * Math.sin(s * 31);

/** The width of each sound. */
const SOUND_WIDTHS = Array.from({ length: ROWS * PER_ROW }, (_, j) => 0.2 + hash(j, 4) * 0.11);
/** How bright the front of each sound is. */
const SOUND_TONES = SOUND_WIDTHS.map((_, j) => 0.42 + hash(j, 6) * 0.22);
/** The centre of each sound in its line. */
const SOUND_CENTRES = SOUND_WIDTHS.map((width, j) =>
  placeInLine(Math.floor(j / PER_ROW), j % PER_ROW, width),
);

/** Light from above, and dark grooves that travel with the sound. */
function skin(s: number, angle: number, radius: number): number {
  const groove = fract(s / 0.06) < 0.3 ? 0.5 : 1;
  return (
    (0.3 + 0.42 * Math.max(0, Math.sin(-angle + 0.5)) + radius * 0.75) * groove +
    0.45 * Math.max(0, Math.sin(-angle * 1.1 + 0.35)) ** 14
  );
}

/** The centre of a sound in its line, after the sounds and gaps before it. */
function placeInLine(row: number, nth: number, width: number): number {
  let x = LINE_MARGIN + width / 2;
  for (let b = 0; b < nth; b++) {
    x += SOUND_WIDTHS[row * PER_ROW + b] + (hash(row * PER_ROW + b, 9) < 0.35 ? 0.11 : 0.035);
  }
  return x;
}

/** The skin of the voice that has not yet reached the cut. */
function placeStream(index: number, total: number, progress: number, grain: Grain): void {
  const speed = SLICE_WIDTH / RELEASE_STEP;
  const five = Math.floor(index / 5);
  const i = five * 2 + (index % 5);
  const columns = Math.round(Math.sqrt(total * 0.52));
  const around = Math.floor((total * 0.4) / columns);
  const x =
    CUT_X + fract((i % columns) / columns - (progress * speed) / STREAM_LENGTH) * STREAM_LENGTH;
  const s = x + progress * speed;
  const radius = voiceAmp(s);
  const angle = ((Math.floor(i / columns) % around) / (around - 1) - 0.5) * Math.PI;
  grain.brightness = skin(s, angle, radius);
  project(grain, x, VOICE_Y + Math.sin(angle) * radius, -Math.cos(angle) * radius, 0, VOICE_YAW);
}

/** A slice of the voice that is let go and turns into a block in a line of sounds. */
function placeSound(index: number, total: number, progress: number, grain: Grain): void {
  const speed = SLICE_WIDTH / RELEASE_STEP;
  const five = Math.floor(index / 5);
  const i = five * 3 + (index % 5) - 2;
  const sounds = ROWS * PER_ROW;
  const j = i % sounds;
  const start = FIRST_RELEASE + j * RELEASE_STEP;
  const u = (progress - start) / 0.1;
  const fall = smoothstep(0, 1, u);
  const arc = Math.sin(fall * Math.PI);

  // A block shows its front, its top and its right side.
  const width = SOUND_WIDTHS[j];
  const spacing = Math.sqrt(
    (width * BLOCK_HEIGHT + width * BLOCK_DEPTH + BLOCK_HEIGHT * BLOCK_DEPTH) /
      ((total * 0.6) / sounds),
  );
  const nx = Math.max(2, Math.floor(width / spacing));
  const ny = Math.max(2, Math.floor(BLOCK_HEIGHT / spacing));
  const nz = Math.max(2, Math.floor(BLOCK_DEPTH / spacing));
  const cell = Math.floor(i / sounds) % (nx * ny + nx * nz + ny * nz);
  const face = cell < nx * ny ? 0 : cell < nx * ny + nx * nz ? 1 : 2;
  const spot = face === 0 ? cell : face === 1 ? cell - nx * ny : cell - nx * ny - nx * nz;
  const columns = face === 2 ? nz : nx;
  const p = (spot % columns) / (columns - 1) - 0.5;
  const v = Math.floor(spot / columns) / ((face === 1 ? nz : ny) - 1) - 0.5;
  const localX = (face === 2 ? 0.5 : p) * width;
  const localY = face === 1 ? -BLOCK_HEIGHT / 2 : v * BLOCK_HEIGHT;
  const localZ = face === 0 ? -BLOCK_DEPTH / 2 : (face === 1 ? v : p) * BLOCK_DEPTH;

  // Until it is let go, the same grains are a slice of the voice.
  const sliceX = START_X + Math.max(-0.3, start - progress) * speed;
  const free = smoothstep(CUT_X + 0.12, CUT_X - 0.3, sliceX);
  const s0 = START_X + start * speed;
  const sx = face === 2 ? 0.5 : p;
  const radius = voiceAmp(s0 + sx * SLICE_WIDTH);
  const angle = (face === 0 ? (v + 0.5) * 0.62 - 0.12 : (v + 0.5) * 0.38 - 0.5) * Math.PI;
  const shrunk = radius * (1 - free * 0.12);
  const round = Math.SQRT2 * shrunk;
  const voiceX =
    START_X + Math.max(0, start - progress) * speed + sx * SLICE_WIDTH * (1 - free * 0.55);
  const voiceY =
    VOICE_Y + (face === 2 ? v * round * Math.sqrt(2 - 4 * p * p) : Math.sin(angle) * shrunk);
  const voiceZ = face === 2 ? p * round * Math.sqrt(2 - 4 * v * v) : -Math.cos(angle) * shrunk;

  // Its place in the line. Every line starts at the same margin.
  const row = Math.floor(j / PER_ROW);
  const nth = j % PER_ROW;
  const lineX = SOUND_CENTRES[j];
  const roll = (1 - fall) * fall * 5;
  const cosRoll = Math.cos(roll);
  const sinRoll = Math.sin(roll);
  const targetX = lineX + localX * cosRoll - localY * sinRoll;
  const targetY = 0.2 + row * 0.235 + localX * sinRoll + localY * cosRoll - arc * 0.16;
  const read =
    gauss(row * PER_ROW + nth, (progress - 0.15) / RELEASE_STEP - 1.5, 1.6) * smoothstep(0.9, 1, u);
  const tone = face === 1 ? 0.98 : face === 2 ? 0.3 : SOUND_TONES[j];

  grain.brightness =
    mix(
      mix(
        face === 2 ? 0.18 : skin(s0 + p * SLICE_WIDTH, angle, radius),
        face === 2 ? 0.2 : 1,
        free * 0.45,
      ),
      tone + read * 0.4,
      fall,
    ) +
    arc * 0.3;
  inVoice.brightness = 1;
  project(inVoice, voiceX, voiceY, voiceZ, 0, VOICE_YAW);
  const bright = grain.brightness;
  project(grain, targetX, targetY, localZ, -0.3, 0);
  grain.x = mix(inVoice.x, grain.x, fall);
  grain.y = mix(inVoice.y, grain.y + 0.03, fall);
  grain.size = mix(inVoice.size * 1.25, grain.size, fall) * (1 + arc * 0.2);
  grain.brightness = bright;
  // slices still inside the voice are not drawn twice
  if (sliceX > CUT_X + SLICE_WIDTH) grain.size = grain.brightness = 0;
}

export const voice: Formation = (index, share, _seed, progress, grain) => {
  const total = share > 0 ? index / share : 13500;
  if (index % 5 < 2) placeStream(index, total, progress, grain);
  else placeSound(index, total, progress, grain);
};
