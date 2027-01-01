import { SCENE_PICTURES } from './scenes.film';
import { FADE, shotAt, stillShot } from './shot.film';

const SPAN = 1.5;
const FADE_SHARE = FADE / SPAN;

describe('shotAt', () => {
  it('holds one scene in its middle', () => {
    expect(shotAt(6, 0.5, SPAN, SCENE_PICTURES)).toEqual({
      from: 6,
      to: 6,
      travel: 0,
      fromProgress: 0.5,
      toProgress: 0.5,
    });
  });

  it('is half way to the next scene at the boundary, from both sides', () => {
    const leaving = shotAt(6, 1, SPAN, SCENE_PICTURES);
    const arriving = shotAt(7, 0, SPAN, SCENE_PICTURES);

    expect(leaving).toEqual({ from: 6, to: 7, travel: 0.5, fromProgress: 1, toProgress: 0 });
    expect(arriving).toEqual(leaving);
  });

  it('keeps the current scene running while it leaves and arrives', () => {
    const leaving = shotAt(6, 1 - FADE_SHARE / 2, SPAN, SCENE_PICTURES);
    const arriving = shotAt(6, FADE_SHARE / 2, SPAN, SCENE_PICTURES);

    expect(leaving.travel).toBeCloseTo(0.25);
    expect(leaving.fromProgress).toBeCloseTo(1 - FADE_SHARE / 2);
    expect(arriving.travel).toBeCloseTo(0.75);
    expect(arriving.toProgress).toBeCloseTo(FADE_SHARE / 2);
  });

  it('has nothing before the first scene or after the last', () => {
    expect(shotAt(0, 0, SPAN, SCENE_PICTURES).travel).toBe(0);
    expect(shotAt(21, 1, SPAN, SCENE_PICTURES)).toMatchObject({ from: 21, to: 21, travel: 0 });
  });

  it('holds a still pose', () => {
    expect(stillShot(5)).toEqual({
      from: 5,
      to: 5,
      travel: 0,
      fromProgress: 0.7,
      toProgress: 0.7,
    });
  });
});
