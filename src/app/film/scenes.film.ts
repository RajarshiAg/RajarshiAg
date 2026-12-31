import type { ScenePicture } from '../interfaces';
import { sortByHand } from './formations/sort-by-hand.formation';
import { sieves } from './formations/sieves.formation';
import { dial } from './formations/dial.formation';
import { swap } from './formations/swap.formation';
import { reel } from './formations/reel.formation';
import { river } from './formations/river.formation';
import { sheets } from './formations/sheets.formation';
import { classify } from './formations/classify.formation';
import { hub } from './formations/hub.formation';
import { extract } from './formations/extract.formation';
import { branches } from './formations/branches.formation';
import { gate } from './formations/gate.formation';
import { rings } from './formations/rings.formation';
import { resolve } from './formations/resolve.formation';
import { minutes } from './formations/minutes.formation';
import { split } from './formations/split.formation';
import { globe } from './formations/globe.formation';
import { book } from './formations/book.formation';
import { voice } from './formations/voice.formation';
import { drive } from './formations/drive.formation';

/** The picture behind each scene, in page order. */
export const SCENE_PICTURES: readonly ScenePicture[] = [
  { formation: null, side: 1, name: 'Rajarshi Agarwal' },
  { formation: sortByHand, side: 1, name: 'How I work', pace: 0.86 },
  {
    formation: sieves,
    side: -1,
    name: 'How I work',
    labels: [
      { text: 'vector matching', x: 0, y: -0.84, from: 0.12, align: 'center' },
      { text: 'gradient boosting', x: 0.62, y: 0.12, from: 0.24 },
      { text: 'agents', x: 0.32, y: 0.72, from: 0.36 },
    ],
  },
  {
    formation: dial,
    side: 1,
    pace: 0.84,
    name: 'How I work',
    labels: [{ text: 'analyst time', x: 0, y: 1.13, from: 0.15, align: 'center' }],
  },
  {
    formation: swap,
    side: -1,
    name: 'How I work',
    labels: [{ text: 'the platform stays', x: 0, y: -1, from: 0.15, align: 'center' }],
  },
  { formation: reel, side: 0, name: 'What I did' },
  {
    formation: river,
    side: 1,
    grain: 1.2,
    name: 'Learning the domain',
    labels: [{ text: 'triage', x: 0.12, y: 0.24, from: 0.35, align: 'center' }],
  },
  {
    formation: sheets,
    side: -1,
    name: 'Auctions CMS',
    labels: [
      { text: 'Angular', x: 0.74, y: -0.6, from: 0.3 },
      { text: 'Node', x: 0.78, y: 0.06, from: 0.36 },
      { text: 'PostgreSQL', x: 0.88, y: 0.8, from: 0.42 },
    ],
  },
  {
    formation: classify,
    side: 1,
    name: 'Auction classification',
    labels: [
      { text: 'vector matching', x: -0.72, y: -1.0, from: 0.15, align: 'center' },
      { text: 'gradient boosting', x: -0.1, y: -0.8, from: 0.25, align: 'center' },
      { text: 'agents', x: 0.52, y: -0.62, from: 0.35, align: 'center' },
    ],
  },
  {
    formation: hub,
    side: -1,
    grain: 1.4,
    name: 'Shared LangGraph platform',
    labels: [{ text: 'central repo', x: 0, y: 0.5, from: 0.15, align: 'center' }],
  },
  {
    formation: extract,
    side: 1,
    pace: 0.92,
    name: 'Auction extraction',
    labels: [
      { text: 'article', x: -1.12, y: -1.1, from: 0.12 },
      { text: 'auction record', x: 0.38, y: -1.1, from: 0.28 },
    ],
  },
  { formation: branches, side: -1, name: 'Financial extraction', grain: 1.5 },
  {
    formation: gate,
    side: 1,
    name: 'Model selection and governance',
    labels: [{ text: 'evaluation pipeline', x: 0, y: -1.02, from: 0.15, align: 'center' }],
  },
  {
    formation: rings,
    side: -1,
    name: 'Funds extraction',
    labels: [
      { text: '92% recall', x: 0, y: -0.11, from: 0.1, align: 'center', big: true },
      { text: '91% precision', x: 0, y: 0.11, from: 0.22, align: 'center', big: true },
    ],
  },
  { formation: resolve, side: 0, name: 'The impact' },
  {
    formation: minutes,
    side: 1,
    name: 'The impact',
    labels: [
      { text: 'minutes of analyst time per item', x: 0, y: 1.17, from: 0.12, align: 'center' },
    ],
  },
  {
    formation: split,
    side: -1,
    name: 'The impact',
    labels: [
      { text: '70 automatic', x: -0.72, y: -0.96, from: 0.3 },
      { text: '20 autofilled, then checked', x: -0.84, y: 0.115, from: 0.32 },
      { text: '10 manual', x: -0.92, y: 0.65, from: 0.34 },
    ],
  },
  {
    formation: globe,
    side: 1,
    name: 'The impact',
    labels: [
      { text: 'North America', x: -1.08, y: -0.96, from: 0.32 },
      { text: 'EMEA', x: 1.08, y: -0.96, from: 0.42, align: 'right' },
      { text: 'APAC', x: 1.08, y: 0.96, from: 0.54, align: 'right' },
    ],
  },
  { formation: book, side: -1, name: 'About' },
  {
    formation: voice,
    side: 1,
    name: 'About',
    labels: [
      { text: 'speech', x: 0.45, y: -1.1, from: 0.15, align: 'center' },
      { text: 'text', x: -0.98, y: 1.2, from: 0.45 },
    ],
  },
  {
    formation: drive,
    side: -1,
    pace: 0.85,
    name: 'About',
    labels: [
      { text: 'plan', x: -0.86, y: 0.86, from: 0.16, align: 'center' },
      { text: 'build', x: 0.42, y: -0.72, from: 0.64 },
    ],
  },
  { formation: null, side: 1, name: 'Contact' },
];

export const SCENE_COUNT = SCENE_PICTURES.length;
