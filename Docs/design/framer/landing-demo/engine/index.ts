import { Field } from '../../../../../src/app/film/field.film';
import { bigLabelSize, labelOpacity, layoutLabels } from '../../../../../src/app/film/label-layout.film';
import { labelRoom, pictureBox } from '../../../../../src/app/film/picture-box.film';
import { MIN_BRIGHTNESS, grainColour } from '../../../../../src/app/film/ramp.film';
import { PORTRAIT } from './DemoPortrait.tsx';
import { SCENE_PICTURES } from './pictures';

export { playFilm } from '../../../../../src/app/film/film-player.film';
export { clamp } from '../../../../../src/app/film/math.film';
export { WALKER_SIZE, drawWalker } from '../../../../../src/app/film/walker.film';
export { GRAIN_ICONS } from '../../../../../src/app/content/grain-icons.content';
export { interpolate } from '../../../../../src/app/helpers/keyframes.helper';
export { TEXT_MOTION } from '../../../../../src/app/content/text-motion.content';
export { autoScroll, clock, makeScene, spanOf } from './clock';

export const sceneName = (scene: number): string => SCENE_PICTURES[scene]?.name ?? '';

/** One scene as a still picture, for the canvas. */
export async function drawStill(
  canvas: HTMLCanvasElement,
  labels: readonly HTMLElement[],
  veil: HTMLElement,
  { scene, at, width, height, textTop }: any,
): Promise<void> {
  const image = new Image();
  image.src = PORTRAIT;
  await image.decode();
  const picture = SCENE_PICTURES[scene];
  const tops: number[] = [];
  tops[scene] = textTop;
  const field = new Field(width, height, image, height, tops);
  const light = !picture.formation && width >= 810;
  const pointer = {
    x: -999,
    y: -999,
    lightX: light ? width * 0.65 : -999,
    lightY: light ? height * 0.45 : -999,
  };
  const pose = at * (picture.pace ?? 1);
  const shot = { from: scene, to: scene, travel: 0, fromProgress: pose, toProgress: pose };
  field.compute(shot, picture.formation ? 5200 : 0, 0, pointer, 1);
  canvas.width = width * 2;
  canvas.height = height * 2;
  const context = canvas.getContext('2d')!;
  context.scale(2, 2);
  for (let i = 0; i < field.count * 4; i += 4) {
    const [x, y, size, brightness] = field.data.subarray(i, i + 4);
    if (brightness < MIN_BRIGHTNESS) continue;
    context.fillStyle = grainColour(brightness);
    context.fillRect(x - size / 2, y - size / 2, size, size);
  }
  veil.style.opacity = picture.formation ? '0' : '1';
  const list = picture.labels ?? [];
  const box = pictureBox(scene, width, height, textTop);
  labels.forEach((element, i) => {
    element.textContent = list[i]?.text ?? '';
    element.style.fontSize = list[i]?.big ? `${bigLabelSize(box)}px` : '';
    element.style.opacity = '0';
  });
  const spots: any[] = [];
  const sizes = labels.map((element) => ({
    width: element.offsetWidth,
    height: element.offsetHeight,
  }));
  layoutLabels(list, box, sizes, labelRoom(scene, width, height, textTop), spots);
  spots.forEach((spot, i) => {
    labels[i].style.opacity = String(labelOpacity(list[i], at));
    labels[i].style.transform = `translate(${spot.x}px,${spot.y}px) translateY(-50%)`;
  });
}
