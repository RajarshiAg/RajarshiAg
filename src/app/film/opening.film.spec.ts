import { applyOpening } from './opening.film';

const frame = () =>
  new Float32Array([10, 20, 3, 0.5, 790, 5, 2, 0.9, 400.25, 599, 4, 1.1, 123, 456, 3, 0.2]);

describe('applyOpening', () => {
  it('leaves the finished frame at progress 1', () => {
    const data = frame();
    applyOpening(data, 800, 600, 1, 1);
    expect(data).toEqual(frame());
  });

  it('leaves the frame alone once nothing of the opening is kept', () => {
    const data = frame();
    applyOpening(data, 800, 600, 0.3, 0);
    expect(data).toEqual(frame());
  });

  it('moves grains while the opening runs', () => {
    const data = frame();
    applyOpening(data, 800, 600, 0.3, 1);
    expect(data).not.toEqual(frame());
  });

  it('does not touch dark grains', () => {
    const data = new Float32Array([10, 20, 3, 0.05]);
    applyOpening(data, 800, 600, 0, 1);
    expect(data).toEqual(new Float32Array([10, 20, 3, 0.05]));
  });
});
