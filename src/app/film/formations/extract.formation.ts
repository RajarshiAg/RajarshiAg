// Extraction. Facts lift out of a paragraph and become fields.
import type { Grain } from '../../interfaces/grain.interface';
import type { GrainSeed } from '../../interfaces/grain-seed.interface';
import type { Formation } from '../../types/formation';
import { fract, gauss, hash, mix, smoothstep } from '../math.film';

const FIELD_COUNT = 5;
/** One grain in this many draws the outline of a field. */
const OUTLINE_EVERY = 9;
/** Length of one path round a field: two long edges (0..2), then two short ends. */
const OUTLINE_LENGTH = 2.6;
const FIELD_TOP = -0.8;
const FIELD_GAP = 0.4;
/** How far in progress each field follows the one before it. */
const FIELD_STAGGER = 0.108;
const LINE_COUNT = 15;
const WORDS_PER_UNIT = 7;
/** The facts in the paragraph: the line each is on, where it starts and how long it is. */
const SPANS = [
  { line: 1, start: 0.12, width: 0.3 },
  { line: 4, start: 0.55, width: 0.36 },
  { line: 7, start: 0.05, width: 0.4 },
  { line: 10, start: 0.4, width: 0.3 },
  { line: 13, start: 0.2, width: 0.42 },
];

function outlineField(seed: GrainSeed, progress: number, grain: Grain): void {
  const field = Math.floor(seed.b * FIELD_COUNT);
  const along = seed.a * OUTLINE_LENGTH;
  const filled = smoothstep(0.31 + field * FIELD_STAGGER, 0.42 + field * FIELD_STAGGER, progress);
  const fieldY = FIELD_TOP + field * FIELD_GAP;
  if (along < 2) {
    grain.x = 0.38 + (along / 2) * 0.69;
    grain.y = fieldY + (seed.c < 0.5 ? -0.13 : 0.13);
  } else {
    grain.x = seed.c < 0.5 ? 0.38 : 1.07;
    grain.y = fieldY + ((along - 2) / 0.6 - 0.5) * 0.26;
  }
  grain.brightness = mix(0.3, 0.95, filled);
}

/** How much of the full measure a line of the paragraph runs. */
function lineLength(line: number): number {
  return line === 5 || line === 14 ? 0.55 : line === 9 ? 0.8 : 1;
}

/** Squeezes a place on a line into its word, which leaves a gap before the next one. */
function intoWord(along: number, line: number): number {
  const place = along * WORDS_PER_UNIT + hash(line, 3) * 3;
  const word = Math.floor(place);
  const wordFill = 0.6 + hash(word, line) * 0.3;
  return (word + fract(place) * wordFill - hash(line, 3) * 3) / WORDS_PER_UNIT;
}

export const extract: Formation = (index, share, seed, progress, grain) => {
  grain.size = 0.95;
  if (index % OUTLINE_EVERY === 0) {
    outlineField(seed, progress, grain);
    return;
  }
  const line = index % LINE_COUNT;
  const thickness = (Math.floor(seed.b * 4) - 1.5) * 0.016;
  let along = seed.a;
  along *= lineLength(line);
  along = intoWord(along, line);
  const textX = -1.12 + along * 1.26;
  const textY = -0.95 + line * 0.136 + thickness;
  grain.x = textX;
  grain.y = textY;
  // the reading line reaches each fact just before it lifts
  const scan = gauss(line, 1.4 + (progress - 0.2) * 27.8, 0.75);
  grain.brightness = 0.36 + scan * 0.35;
  for (let field = 0; field < FIELD_COUNT; field++) {
    const span = SPANS[field];
    if (span.line !== line || along < span.start || along > span.start + span.width) continue;
    // leading words leave first, so a fact stretches across the gap
    const within = (along - span.start) / span.width;
    const leaves = 0.2 + field * FIELD_STAGGER + (1 - within) * 0.07;
    const lift = smoothstep(leaves, leaves + 0.17, progress);
    const arc = Math.sin(lift * Math.PI);
    grain.x = mix(textX, 0.45 + within * 0.55, lift);
    grain.y =
      mix(textY, FIELD_TOP + field * FIELD_GAP + thickness * 2, lift) - arc * (0.08 + field * 0.05);
    grain.size = 1 + arc * 0.5 + lift * 0.15;
    grain.brightness = 1.08;
  }
};
