import type { SceneContent } from '../../interfaces/scene-content.interface';

/** What I did: extraction and model governance. */
export const EXTRACTION_SCENES: readonly SceneContent[] = [
  {
    kind: 'episode',
    role: 'Auction extraction',
    headline: 'Figures out of prose, not tables.',
    beats: [
      'Once an item is known to be an auction, its facts still live inside sentences written to be read, not parsed.',
      'Prompting hit a ceiling that was the model, not the instruction. It lost track of decisions it had made itself.',
      'I rebuilt it as a stricter graph on the shared platform, then went after the model.',
    ],
    figures: [
      {
        value: '31 to 3.1 min',
        label: 'analyst time per item across the whole process, AI processing excluded',
      },
      {
        value: '70 / 20 / 10',
        label: '% of records created automatically, autofilled then checked, manual',
      },
    ],
  },
  {
    kind: 'episode',
    role: 'Financial extraction',
    headline: 'One pipeline, then other people asked for it.',
    beats: [
      'It pulls EBITDA, revenue and related figures out of articles.',
      'I built it alongside my main remit, because the auctions problem had already produced the technique.',
      'It now serves other domains and products across the company.',
    ],
    figures: [
      {
        value: 'Multi-domain',
        label: 'built for one remit, now shared',
      },
    ],
  },
  {
    kind: 'episode',
    role: 'Model selection and governance',
    headline: 'No evaluation pipeline, no onboarding.',
    beats: [
      'Changing models cost each project days of manual effort. The blocker was process, not hardware.',
      'I benchmarked alternatives on AWS Bedrock and moved us to RedHat AI’s FP8-quantized Gemma 4 31B Instruct.',
      'I now own cost, scaling and who gets onboarded.',
    ],
    figures: [
      {
        value: 'Evals',
        label: 'the condition of entry',
      },
    ],
  },
  {
    kind: 'episode',
    role: 'Funds extraction',
    headline: 'New domain, two weeks, and a team to lead.',
    beats: [
      'The hardest call was accepting that my auction pipeline could not be fully reused. I had two days to learn the domain, and had to set my own biases aside.',
      'It links investors, fund managers, funding rounds and commitments from our own data and public sources. I designed the schemas with a subject expert, and improved the quality-check screens another team built.',
    ],
    figures: [
      {
        value: '92%',
        label: 'recall',
      },
      {
        value: '91%',
        label: 'precision',
      },
    ],
  },
];
