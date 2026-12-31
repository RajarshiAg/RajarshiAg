import design from '../../../Docs/design/framer/scenes.json';
import { SCENES } from './scenes.content';

// Link and button labels are controls, not scene content.
const expected = design.scenes.map(({ kind, text }) => {
  const { name, links, buttons, ...rest } = text as Record<string, unknown>;
  return name ? { kind, headline: String(name).replace(/\s+/g, ' '), ...rest } : { kind, ...rest };
});

// Text size is layout, which the design file does not hold.
const written = SCENES.map((scene) => {
  if (scene.kind !== 'title') return scene;
  const { phoneSize, ...rest } = scene;
  return rest;
});

describe('scene content', () => {
  it('has all 22 scenes', () => {
    expect(SCENES).toHaveLength(22);
  });

  it('matches the design word for word, in order', () => {
    expect(written).toStrictEqual(expected);
  });

  it('dates nothing but the two education entries', () => {
    const strings = (value: unknown): string[] =>
      typeof value === 'string' ? [value] : Object.values(value as object).flatMap(strings);
    const dated = strings(SCENES).filter((text) => /\b(19|20)\d\d\b/.test(text));
    const about = SCENES.find((scene) => scene.kind === 'about');

    expect(dated).toEqual(about?.figures.map((figure) => figure.label));
    expect(dated).toHaveLength(2);
  });
});
