import type { SceneContent } from '../../interfaces/scene-content.interface';

/** What I did: the domain, the auction work and the platform. */
export const AUCTIONS_SCENES: readonly SceneContent[] = [
  {
    kind: 'title',
    headline: 'What I did',
    phoneSize: 64,
  },
  {
    kind: 'episode',
    role: 'Learning the domain',
    headline: 'Nobody had structured this domain before.',
    beats: [
      'M&A auctions run for up to two years, and the signal arrives as journalism, scoops and rumour. Never as data.',
      'There was no prior art to borrow, so the schema had to be invented before a pipeline could be pointed at anything.',
      'I did the analyst job by hand, then mapped the value stream. The cost was in deciding what deserved attention.',
    ],
    figures: [
      {
        value: '31 min',
        label: 'analyst time per item before anything was built',
      },
      {
        value: 'Triage',
        label: 'the bottleneck, not drafting',
      },
    ],
  },
  {
    kind: 'episode',
    role: 'Auctions CMS',
    headline: 'Built the workspace before the automation.',
    beats: [
      'There was no analyst-facing system to extend. The record model and the workspace that edits it were designed together.',
      'I built a separate production application, frontend and backend, plus the auctions module inside Mergermarket.',
      'The workspace came first. A pipeline with nowhere good to land its output is a pipeline nobody trusts.',
    ],
    figures: [
      {
        value: '~90%',
        label: 'of the frontend and backend written by me',
      },
    ],
  },
  {
    kind: 'episode',
    role: 'Auction classification',
    headline: 'Is this an auction? No human has to decide.',
    beats: [
      'Coverage was capped by how fast analysts could read what came in.',
      'Vector matching runs first, then gradient boosting, then agents. The expensive stage only sees what survived the cheap ones.',
      'I chose recall over precision. A missed auction is invisible. A false positive costs an analyst half a minute.',
    ],
    figures: [
      {
        value: '100%',
        label: 'of triage automated',
      },
      {
        value: '99 / 97',
        label: 'recall and precision, %',
      },
    ],
  },
  {
    kind: 'episode',
    role: 'Shared LangGraph platform',
    headline: 'Promptflow hit end of life. Somebody had to build the successor.',
    beats: [
      'Every AI project in the company sat on a framework with an end date, and each team would have migrated alone.',
      'Multi-repo, not monorepo. A central repo holds what is common, and teams clone a template to start or migrate.',
      'Teams keep their own deploys. Adoption fails when it costs a team its autonomy.',
    ],
    figures: [
      {
        value: 'Sole owner',
        label: 'designed, built and governed by me',
      },
    ],
  },
];
