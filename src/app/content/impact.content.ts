import type { Metric } from '../interfaces';

/** Hero figures — moved down to §02 Impact Climax per owner ruling W7. Kept for backwards compatibility. */
export const HERO_FIGURES: Metric[] = [];

/** §02 Impact Climax — the whole reel resolved into paired before/after figures and governance metrics. */
export const IMPACT: Metric[] = [
  {
    label: 'Analyst time per item',
    before: '31',
    after: '3.1',
    suffix: ' min',
    condition: 'Human time only; AI processing excluded.',
    accent: true,
  },
  {
    label: 'Triage',
    before: 'manual',
    after: '100%',
    condition: 'Automated end to end.',
  },
  {
    label: 'Created with no human',
    before: '0',
    after: '40%',
    condition: 'A further 30% auto-created, then quality-checked.',
  },
  {
    label: 'Analyst headcount',
    before: '8',
    after: '6',
    condition: 'While coverage went from UK/DACH and US to NA, EMEA and APAC.',
  },
  {
    label: 'LLM spend governed',
    before: null,
    after: '~$24k',
    suffix: '/mo',
    condition: 'Allocation, scaling and onboarding, as of August 2026.',
  },
];
