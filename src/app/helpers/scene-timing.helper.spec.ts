import { sceneSpan, textProgress } from './scene-timing.helper';

describe('scene timing', () => {
  const timing = {
    play: 2,
    holds: [
      { at: 0.25, screens: 1 },
      { at: 0.75, screens: 1 },
    ],
  };

  it('adds the holds to the scene', () => {
    expect(sceneSpan(timing)).toBe(4);
  });

  it('stops the text during each hold and plays it in between', () => {
    const at = (screens: number) => textProgress(screens / 4, timing);
    expect([0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4].map(at)).toEqual([
      0, 0.25, 0.25, 0.25, 0.5, 0.75, 0.75, 0.75, 1,
    ]);
  });
});
