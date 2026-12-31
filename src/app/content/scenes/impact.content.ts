import type { SceneContent } from '../../interfaces/scene-content.interface';

/** The impact. */
export const IMPACT_SCENES: readonly SceneContent[] = [
  {
    kind: 'title',
    headline: 'The impact',
    phoneSize: 54,
  },
  {
    kind: 'proof',
    role: 'The impact',
    headline: 'Half an hour of analyst time became three minutes.',
    evidence:
      'Per item, across the whole process. This is human time only. AI processing is excluded.',
    figures: [
      {
        value: '31 to 3.1 min',
        label: 'analyst time per item',
      },
    ],
  },
  {
    kind: 'proof',
    role: 'The impact',
    headline: 'Most records no longer wait for a person.',
    evidence:
      'Triage needs nobody. Seven in ten records are created with no one involved. Two in ten are autofilled and checked by a person, and one in ten is still manual.',
    figures: [
      {
        value: '100%',
        label: 'of triage automated',
      },
      {
        value: '70 / 20 / 10',
        label: '% automatic, autofilled then checked, manual',
      },
    ],
  },
  {
    kind: 'proof',
    role: 'The impact',
    headline: 'More of the world, with a smaller team.',
    evidence:
      'Coverage grew from the UK, DACH and the US to North America, EMEA and APAC. Speed and quality both improved.',
    figures: [
      {
        value: '8 to 6',
        label: 'analysts on the team',
      },
    ],
  },
];
