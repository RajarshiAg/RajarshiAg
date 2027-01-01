import type { ScenePicture } from '../../../../../src/app/interfaces';
import { climb } from '../../../../../src/app/film/formations/climb.formation';
import { SCENE_PICTURES as ALL } from '../../../../../src/app/film/scenes.film';
import { SCENES } from './DemoScenes.tsx';

/** The run-down of all eight projects, which only the short page has. */
const RUNDOWN: Record<string, ScenePicture> = {
  'climb-1': { formation: climb({ first: 0, last: 2, start: 0 }), side: -1, name: 'What I did' },
  'climb-2': { formation: climb({ first: 3, last: 5, start: 2.6 }), side: -1, name: 'What I did' },
  'climb-3': {
    formation: climb({ first: 6, last: 7, start: 5.6, finale: true }),
    side: -1,
    name: 'What I did',
  },
};

export const SCENE_PICTURES: readonly ScenePicture[] = SCENES.map(({ picture }) =>
  typeof picture === 'string' ? RUNDOWN[picture] : ALL[picture],
);
export const SCENE_COUNT = SCENE_PICTURES.length;
