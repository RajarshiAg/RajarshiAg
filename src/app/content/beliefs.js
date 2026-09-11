/**
 * TODO(owner): drafts. These are drawn from things Rajarshi actually did, but
 * they are my words for his position (BRIEF.md §7 item 2). Rewrite any that
 * don't sound like you — this is the section where the wrong voice is fatal.
 */
export const BELIEFS = [
    {
        claim: 'Do the job by hand before you automate it.',
        evidence: [
            { t: 'I structured auction records manually before writing a line of pipeline. That is how I found the bottleneck was ' },
            { t: 'triage, not writing', strong: true },
            { t: ' — which is not where anyone assumed it was.' },
        ],
    },
    {
        claim: 'Cheapest filter first. Agents are the last resort, not the first idea.',
        evidence: [
            { t: 'Vector matching, then gradient boosting, then agents. Running agents across ' },
            { t: '3,000 items a day', strong: true },
            { t: ' is a budget line, not an architecture.' },
        ],
    },
    {
        claim: "Measure the human's time, not the machine's.",
        evidence: [
            { t: 'Every number I publish is analyst time. ' },
            { t: 'AI processing is excluded', strong: true },
            { t: ' — counting it would flatter the result and tell you nothing about whether the job got easier.' },
        ],
    },
    {
        claim: 'A model you cannot swap out is a model you are stuck with.',
        evidence: [
            { t: 'Teams could not move to better models because nothing had an evaluation pipeline. I made one ' },
            { t: 'a condition of onboarding', strong: true },
            { t: ' to the platform I run.' },
        ],
    },
];
