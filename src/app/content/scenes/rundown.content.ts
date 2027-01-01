import type { RundownScene } from '../../interfaces';

/** All eight projects at a glance, in order. */
export const RUNDOWN_SCENES: readonly RundownScene[] = [
  {
    kind: 'rundown',
    headline: 'First I learned the job, then I automated it.',
    start: 1,
    projects: [
      {
        name: 'Learning the domain',
        line: 'I did the analyst job by hand and found that the time went on triage, not drafting.',
      },
      {
        name: 'Auctions CMS',
        line: 'The workspace our analysts use. I wrote about 90% of it, frontend and backend.',
      },
      {
        name: 'Auction classification',
        line: 'Decides what is an auction. Triage is 100% automated, at 99% recall and 97% precision.',
      },
    ],
  },
  {
    kind: 'rundown',
    headline: 'Then I built what other teams could use.',
    start: 4,
    projects: [
      {
        name: 'Shared LangGraph platform',
        line: 'The successor to Promptflow for our AI projects. I designed it, built it and govern it.',
      },
      {
        name: 'Auction extraction',
        line: 'Turns articles into records: 70% automatic, 20% autofilled then checked, 10% manual.',
      },
      {
        name: 'Financial extraction',
        line: 'Pulls EBITDA and revenue figures from articles. Other domains now use it too.',
      },
    ],
  },
  {
    kind: 'rundown',
    headline: 'Now I choose the models and lead a team.',
    start: 7,
    projects: [
      {
        name: 'Model selection and governance',
        line: 'No evaluation pipeline, no onboarding. I own cost, scaling and who gets onboarded.',
      },
      {
        name: 'Funds extraction',
        line: 'Links investors, fund managers and funding rounds, at 92% recall and 91% precision.',
      },
    ],
    more: 'See the full story',
  },
];
