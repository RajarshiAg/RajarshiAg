import { SCENE_PICTURES as ALL } from '../../../../../src/app/film/scenes.film';
import { SCENES } from './DemoScenes.tsx';

export const SCENE_PICTURES = SCENES.map(({ picture }) => ALL[picture]);
export const SCENE_COUNT = SCENE_PICTURES.length;
