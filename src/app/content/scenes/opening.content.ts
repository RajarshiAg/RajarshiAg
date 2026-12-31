import type { SceneContent } from '../../interfaces/scene-content.interface';

/** The hero and how Rajarshi works. */
export const OPENING_SCENES: readonly SceneContent[] = [
  {
    kind: 'hero',
    headline: 'Rajarshi Agarwal',
    title: 'Applied AI Engineer',
    otherTitles: 'Full-stack engineer / Platform owner / Model governance',
    subhead: 'I design AI systems, own the platform they run on, and govern what they cost.',
  },
  {
    kind: 'belief',
    headline: 'Do the job by hand before you automate it.',
    evidence:
      'I structured auction records manually before writing a line of pipeline. That is how I found the bottleneck was triage, not writing.',
  },
  {
    kind: 'belief',
    headline: 'Cheapest filter first. Agents are the last resort.',
    evidence:
      'Vector matching, then gradient boosting, then agents. Running agents across everything that arrives is a budget line, not an architecture.',
  },
  {
    kind: 'belief',
    headline: 'Measure the human’s time, not the machine’s.',
    evidence:
      'Every number I publish is analyst time. AI processing is excluded, because counting it tells you nothing about whether the job got easier.',
  },
  {
    kind: 'belief',
    headline: 'A model you cannot swap out is a model you are stuck with.',
    evidence:
      'Teams could not move to better models because nothing had an evaluation pipeline. I made one a condition of joining the platform I run.',
  },
];
