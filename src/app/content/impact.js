/** Hero figures — what a forty-second reader gets without scrolling (BRIEF.md §3). */
export const HERO_FIGURES = [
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
        label: 'LLM spend governed',
        before: null,
        after: '~$24k',
        suffix: '/mo',
        condition: 'Allocation, scaling and onboarding, as of August 2026.',
    },
];
/** §02 — the whole reel resolved into paired before/after figures. */
export const IMPACT = [
    {
        label: 'Analyst time per item',
        before: '31',
        after: '3.1',
        suffix: ' min',
        condition: 'Human time only; AI processing excluded.',
        accent: true,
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
];
