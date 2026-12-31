import type { SceneContent } from '../../interfaces/scene-content.interface';

/** About, earlier work and contact. */
export const ABOUT_SCENES: readonly SceneContent[] = [
  {
    kind: 'about',
    role: 'About',
    headline: 'Buried in documents? I build the AI that reads them.',
    evidence:
      'If your team needs manual reading automated, one AI platform everyone can share, or models chosen on evidence, that is what I do best.',
    learning:
      'A true master never stops learning. I know more today than I did yesterday, and I still have room to grow.',
    figures: [
      {
        value: 'IIT Kharagpur',
        label: 'Executive PG Programme, Generative AI and Agentic AI. 2026 to 2027',
      },
      {
        value: 'SRM Institute',
        label: 'B.Tech, Computer Science and Big Data Analytics. 2020 to 2024, Best Student Award',
      },
    ],
  },
  {
    kind: 'proof',
    role: 'Samsung R&D Institute India, research internship',
    headline: 'Before agents, I worked on speech.',
    evidence:
      'Phoneme work for English to Indian-language translation, and Indian-language speech-to-text. I built the dataset from scratch and led four fellow interns.',
    figures: [
      {
        value: '80 to 98.6%',
        label: 'model accuracy on that dataset',
      },
    ],
  },
  {
    kind: 'proof',
    role: 'Personal project',
    headline: 'Plan it carefully. Then let it run.',
    evidence:
      'An AI software workflow that keeps the engineer in the driving seat: planning, specs and checks up front, then largely unattended building. ION’s AI engineering teams use it.',
    figures: [
      {
        value: 'Up to 60%',
        label: 'lower AI cost, measured',
      },
    ],
  },
  {
    kind: 'contact',
    headline: 'Let’s talk.',
  },
];
