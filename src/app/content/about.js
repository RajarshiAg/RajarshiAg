/**
 * §03's further work. Transcribed from PRODUCT.md, never from memory.
 *
 * Placement inside §03 is NOT decided here: BRIEF.md §3 defines the section as
 * portrait, education, resume link and location, and these two widen it. Where
 * they sit is `/impeccable layout`'s call. `about.spec.ts` holds the two
 * constraints PRODUCT.md states outright.
 */
export const ABOUT = [
    {
        id: 'ai-sdlc',
        title: 'An AI software development workflow',
        // PRODUCT.md records no date for this work. None is invented here.
        when: null,
        attribution: 'Personal project — not ION work',
        body: [
            { t: 'Designed a workflow that keeps the engineer in the driving seat: ' },
            {
                t: 'focused human planning, spec and PRD preparation, and AI-checked consistency',
                strong: true,
            },
            {
                t: ' up front, then largely unattended implementation at senior-developer quality. Correctness is pushed into the first iteration rather than into days of debugging. ION AI engineering teams use it.',
            },
        ],
        metrics: [
            {
                label: 'AI cost',
                before: null,
                after: 'up to 60%',
                suffix: ' lower',
                condition: 'Measured; up to.',
            },
        ],
    },
    {
        id: 'samsung-prism',
        title: 'Samsung R&D Institute India — PRISM Research Intern',
        when: 'November 2022 – October 2023',
        attribution: 'Research internship',
        body: [
            { t: 'Sequence-to-sequence models and NLP dataset creation: phoneme work for ' },
            { t: 'English-to-Indian-language translation', strong: true },
            { t: ', and Indian-language speech-to-text. Built a dataset from scratch, and led four ' },
            { t: 'peers on the internship programme', strong: true },
            { t: '.' },
        ],
        metrics: [
            {
                label: 'Model accuracy',
                before: '80%',
                after: '98.6%',
                condition: 'On the dataset built from scratch for the task.',
            },
        ],
    },
];
