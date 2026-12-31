import type { Formation } from '../../types/formation';
import { hash, mix, smoothstep } from '../math.film';

const CARD_COUNT = 120;
const CARD_WIDTH = 0.165;
const CARD_HEIGHT = 0.095;
/** Grains per card assumed when the grain's share is zero and cannot be measured. */
const FALLBACK_GRAINS_PER_CARD = 98;
const CARD_ASPECT = 1.75;
const COLUMN_COUNT = 10;
const ROWS_PER_GROUP = 4;
/** How bright each group of rows is once sorted, top group first. */
const GROUP_BRIGHTNESS = [0.92, 0.68, 0.46];

/** How far a card has travelled from the heap to its place; cards leave one after another. */
function sortedAmount(card: number, progress: number): number {
  const delay = (card / CARD_COUNT) * 0.52;
  return smoothstep(0.1 + delay, 0.24 + delay, progress);
}

// Belief 1. A heap of records is picked up card by card and sorted.
export const sortByHand: Formation = (index, share, _seed, progress, grain) => {
  const card = index % CARD_COUNT;
  const dot = Math.floor(index / CARD_COUNT);
  // Phones carry fewer grains, so each card's grid is sized to what it holds.
  const grainsPerCard = share ? index / share / CARD_COUNT : FALLBACK_GRAINS_PER_CARD;
  const gridColumns = Math.round(Math.sqrt(grainsPerCard * CARD_ASPECT));
  const gridRows = Math.max(2, Math.floor(grainsPerCard / gridColumns));
  // The grain's offset from the centre of its card.
  const offsetX = ((dot % gridColumns) / (gridColumns - 1) - 0.5) * CARD_WIDTH;
  const offsetY = ((Math.floor(dot / gridColumns) % gridRows) / (gridRows - 1) - 0.5) * CARD_HEIGHT;
  const scatterX = hash(card, 1);
  const scatterTilt = hash(card, 2);
  const scatterY = hash(card, 3);
  const sorted = sortedAmount(card, progress);
  // Where the card lies in the heap.
  const heapX = (scatterX + scatterTilt - 1) * 1.05;
  const heapY = 0.98 - scatterY * 0.95 * (1 - Math.abs(heapX) / 1.15);
  // Where the card belongs in the sorted table.
  const column = card % COLUMN_COUNT;
  const row = Math.floor(card / COLUMN_COUNT);
  const group = Math.floor(row / ROWS_PER_GROUP);
  const tableX = -0.9 + column * 0.2;
  const tableY = -0.9 + row * 0.145 + group * 0.06;
  const angle = (scatterTilt - 0.5) * 3 * (1 - sorted);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const lift = Math.sin(sorted * Math.PI);
  grain.x = mix(heapX, tableX, sorted) + offsetX * cos - offsetY * sin;
  grain.y = mix(heapY, tableY, sorted) - lift * 0.28 + offsetX * sin + offsetY * cos;
  grain.size = 1 + lift * 0.25;
  grain.brightness = mix(0.3 + scatterX * 0.4, GROUP_BRIGHTNESS[group], sorted) + lift * 0.45;
};
