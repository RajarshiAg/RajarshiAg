import { hasReached, lastReached, pinLine } from './pin-line.helper';

describe('pin line helpers', () => {
  const at = (top: number) => {
    const el = document.createElement('div');
    el.getBoundingClientRect = () => ({ top }) as DOMRect;
    return el;
  };

  afterEach(() => document.documentElement.style.removeProperty('--stage-top'));

  it('reads the line from --stage-top, in px', () => {
    document.documentElement.style.setProperty('--stage-top', '146px');
    expect(pinLine()).toBe(146);
  });

  it('reads 0 when the line is not defined', () => {
    expect(pinLine()).toBe(0);
  });

  it('counts an element on the line, or a pixel short of it, as reached', () => {
    expect(hasReached(at(100), 100)).toBe(true);
    expect(hasReached(at(100.8), 100)).toBe(true);
    expect(hasReached(at(102), 100)).toBe(false);
  });

  it('finds the last element to have reached the line', () => {
    expect(lastReached([at(-900), at(-100), at(90), at(400)], 100)).toBe(2);
  });

  it('lands on the right element after a jump across several', () => {
    expect(lastReached([at(-3000), at(-2000), at(-1000), at(-10), at(800)], 100)).toBe(3);
  });

  it('finds none before the first has arrived', () => {
    expect(lastReached([at(300), at(900)], 100)).toBe(-1);
  });
});
