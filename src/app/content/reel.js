/**
 * The seven episodes, in the owner's order.
 *
 * Every figure here traces to PRODUCT.md. Nothing is transcribed from the comp
 * where the two disagree, and nothing is carried over from memory.
 *
 * TODO(owner): the dates in `when` are the comp's reconstruction and are
 * unverified (BRIEF.md §7 item 1). Correct them before publication.
 */
export const EPISODES = [
    {
        id: 'learning-the-domain',
        when: '2024 · Q1',
        title: 'Learning the domain',
        role: 'Before any of it could be built',
        lede: { head: 'Nobody had structured ', em: 'this domain', tail: ' before.' },
        beats: [
            {
                key: 'Situation',
                parts: [
                    {
                        t: 'M&A auction processes run up to two years, and the parties inside them suppress information on purpose. The signal arrives as journalism, scoops and rumour, never as data.',
                    },
                ],
            },
            {
                key: 'Problem',
                parts: [
                    { t: 'No prior art to borrow — no competitor structures this domain at all. The ' },
                    { t: 'schema had to be invented', strong: true },
                    { t: ' before a pipeline could be pointed at anything.' },
                ],
            },
            {
                key: 'What I did',
                parts: [
                    { t: 'Did the analyst job by hand, then ran ' },
                    { t: 'value stream mapping', strong: true },
                    {
                        t: ' across it. That located the real cost: analysts spent most of their 31 minutes deciding what deserved attention, not writing the record.',
                    },
                ],
            },
        ],
        stack: [],
        metrics: [
            {
                label: 'Baseline',
                before: null,
                after: '31',
                suffix: ' min',
                condition: 'Analyst time per item before anything was built. Human time only; AI processing excluded.',
            },
            {
                label: 'Bottleneck found',
                before: null,
                after: 'Triage',
                condition: 'Not drafting — which is where the effort would otherwise have gone.',
            },
        ],
    },
    {
        id: 'auctions-cms',
        when: '2024',
        title: 'Auctions CMS',
        role: 'Angular 20 · Node · PostgreSQL — owner, ~90% written',
        lede: { head: 'Built the workspace ', em: 'before the automation', tail: '.' },
        beats: [
            {
                key: 'Problem',
                parts: [
                    {
                        t: 'The domain had no prior structured representation, so there was no analyst-facing system to extend. The record model and the workspace that edits it had to be designed together.',
                    },
                ],
            },
            {
                key: 'What I built',
                parts: [
                    { t: 'A separate production application, ' },
                    { t: 'frontend and backend both', strong: true },
                    {
                        t: ', plus the auctions module inside Mergermarket that ships the records to subscribers.',
                    },
                ],
            },
            {
                key: 'Decision',
                parts: [
                    {
                        t: 'The workspace came first. A pipeline with nowhere good to land its output is a pipeline nobody trusts.',
                    },
                ],
            },
        ],
        stack: ['Angular 20', 'Node', 'React', 'PostgreSQL'],
        metrics: [
            {
                label: 'Authorship',
                before: null,
                after: '~90%',
                condition: 'Of the Auctions CMS frontend and backend.',
            },
            {
                label: 'Reach',
                before: null,
                after: 'Client-facing',
                condition: 'The Mergermarket auctions module is the subscriber surface.',
            },
        ],
    },
    {
        id: 'auction-classification',
        when: '2024 — 2025',
        title: 'Auction classification',
        role: 'Python · Promptflow · ChromaDB — wrote the pipeline',
        lede: { head: 'Triage went to ', em: 'zero human decisions', tail: '.' },
        beats: [
            {
                key: 'Problem',
                parts: [
                    {
                        t: 'About 3,000 input items a day arriving, and coverage capped by how fast six analysts could read.',
                    },
                ],
            },
            {
                key: 'Decision',
                parts: [
                    { t: '' },
                    { t: 'Cheapest filter first.', strong: true },
                    {
                        t: ' Vector matching, then gradient boosting, then agents — so the expensive stage only ever sees what survived the cheap ones.',
                    },
                ],
            },
            {
                key: 'Constraint',
                parts: [
                    {
                        t: 'Recall over precision. A missed auction is invisible and unrecoverable; a false positive costs one analyst half a minute.',
                    },
                ],
            },
        ],
        stack: ['Python', 'Promptflow', 'ChromaDB', 'Redis'],
        metrics: [
            {
                label: 'Triage',
                before: 'manual',
                after: '100%',
                condition: 'No work item requires a human to classify it.',
            },
            {
                label: 'Recall / precision',
                before: null,
                after: '99 / 97',
                suffix: '%',
                condition: 'Achieved on 2024-era models. Nothing was automated before this, so there is no baseline to compare against.',
            },
            {
                label: 'Throughput',
                before: '3k',
                after: '150',
                condition: 'Input items a day, narrowed to auction records a day.',
            },
        ],
    },
    {
        id: 'langgraph-platform',
        when: '2026',
        title: 'Shared LangGraph platform',
        role: 'TypeScript · Next — designed it, built it, owns it',
        lede: {
            head: 'Promptflow hit end of life. ',
            em: 'Somebody had to build the successor',
            tail: '.',
        },
        beats: [
            {
                key: 'Problem',
                parts: [
                    {
                        t: 'Every AI project in the company sat on a framework with a date on it, and each team would otherwise have solved the migration alone, six different ways.',
                    },
                ],
            },
            {
                key: 'Decision',
                parts: [
                    { t: '' },
                    { t: 'Multi-repo, not monorepo.', strong: true },
                    {
                        t: ' A central repo holds everything common across projects; a template repo teams clone to start or migrate. They keep their own deploys — adoption fails when it costs a team its autonomy.',
                    },
                ],
            },
            {
                key: 'Scope',
                parts: [
                    {
                        t: 'Company-wide. Other teams migrate onto it, and the auction extraction pipeline was the first thing built on it.',
                    },
                ],
            },
        ],
        stack: ['TypeScript', 'Next', 'LangGraph', 'PostgreSQL', 'Redis'],
        metrics: [
            {
                label: 'Ownership',
                before: null,
                after: 'Sole',
                condition: 'Designed, built and governed by me.',
            },
            {
                label: 'Blast radius',
                before: null,
                after: 'Company',
                condition: 'The migration path for every project leaving Promptflow.',
            },
        ],
    },
    {
        id: 'auction-extraction',
        when: '2026',
        title: 'Auction extraction',
        role: 'LangGraph · TypeScript — built on the shared platform',
        lede: { head: 'Figures out of ', em: 'prose', tail: ', not tables.' },
        beats: [
            {
                key: 'Problem',
                parts: [
                    {
                        t: 'The record fields live inside sentences written to be read, not parsed. There was nothing structured to extract from.',
                    },
                ],
            },
            {
                key: 'What broke',
                parts: [
                    { t: 'Prompt and context engineering hit a ceiling that was the model, not the instruction. It would ' },
                    { t: 'lose track of a decision it had itself made', strong: true },
                    { t: ' before producing output, or read a negation as an assertion.' },
                ],
            },
            {
                key: 'What I did',
                parts: [
                    {
                        t: 'Built it on a stricter graph on the shared platform, then went after the model. This is the work that led directly to the benchmarking and the governance role.',
                    },
                ],
            },
        ],
        stack: ['LangGraph', 'TypeScript'],
        metrics: [
            // Owner ruling, 2026-09-11: PRODUCT.md records "~90% reduction in time to
            // complete" once, under the auctions outcomes, and it stays here. Financial
            // extraction gets its own figures when they are measured; until then it says
            // so rather than borrowing this one.
            {
                label: 'Time to complete',
                before: null,
                after: '~90%',
                suffix: ' faster',
                condition: 'Human analyst time only; AI processing excluded. In production; still in active development.',
            },
            {
                label: 'Foundation',
                before: null,
                after: 'Platform',
                condition: 'The first project built on the shared LangGraph platform.',
            },
        ],
    },
    {
        id: 'financial-extraction',
        when: '2025 · alongside',
        title: 'Financial extraction',
        // TODO(owner): PRODUCT.md dates this only as "built alongside his main remit".
        // The comp guessed 2025; that guess is not restated as fact here.
        role: 'Built independently, alongside the main remit',
        lede: { head: 'One pipeline, then ', em: 'other people asked for it', tail: '.' },
        beats: [
            {
                key: 'What it does',
                parts: [
                    { t: 'Extracts ' },
                    { t: 'EBITDA, revenue and related figures', strong: true },
                    { t: ' from articles — prose written for a reader, not a parser.' },
                ],
            },
            {
                key: 'How it started',
                parts: [
                    {
                        t: 'Built alongside the main remit rather than as assigned work, because the auctions problem had already produced the technique.',
                    },
                ],
            },
            {
                key: 'Where it went',
                parts: [
                    { t: 'Now serving ' },
                    { t: 'multiple other domains and products', strong: true },
                    { t: ' across the company.' },
                ],
            },
        ],
        stack: ['LangGraph', 'TypeScript'],
        metrics: [
            {
                label: 'Extracts',
                before: null,
                after: 'EBITDA',
                suffix: ' / revenue',
                condition: 'And related figures, from prose in articles.',
            },
            {
                label: 'Spread',
                before: null,
                after: 'Multi-domain',
                condition: 'Built for one remit; now serving other domains and products company-wide.',
            },
            {
                label: 'Time saved',
                before: null,
                after: 'Not measured',
                condition: 'This pipeline has no separate baseline of its own. Rather than borrow the auction pipeline\u2019s figure, it publishes none.',
            },
        ],
    },
    {
        id: 'model-governance',
        when: '2026 · current',
        title: 'Model selection and governance',
        role: 'Benchmarking, cost, scaling, onboarding',
        lede: { head: 'I asked for a better model. ', em: 'Then I was handed the bill', tail: '.' },
        beats: [
            {
                key: 'Starting point',
                parts: [
                    {
                        t: 'On the requesting side: Llama-3.1-70B-Instruct, Qwen-3-32B, Qwen-3-30B-A3B, Qwen-2-GTE-1.5B.',
                    },
                ],
            },
            {
                key: 'What I found',
                parts: [
                    { t: 'No free instance existed to move to, and projects had ' },
                    { t: 'no automated evaluation pipelines', strong: true },
                    {
                        t: ' — so changing models cost days of manual effort per project. The blocker was process, not hardware.',
                    },
                ],
            },
            {
                key: 'What I did',
                parts: [
                    { t: 'Benchmarked alternatives on AWS Bedrock, moved to ' },
                    { t: "RedHat AI's FP8-quantized Gemma 4 31B Instruct", strong: true },
                    {
                        t: ', stood up the instance, and took ownership of cost, scaling and who gets onboarded — with an evaluation pipeline as the condition of entry.',
                    },
                ],
            },
        ],
        stack: ['AWS Bedrock', 'Gemma 4 31B FP8', 'RedHat AI'],
        metrics: [
            {
                label: 'Spend governed',
                before: '~$3k',
                after: '~$24k',
                suffix: '/mo',
                condition: 'A trajectory as of August 2026, one month after taking it over — not a steady state.',
            },
            {
                label: 'Entry condition',
                before: null,
                after: 'Evals',
                condition: 'No automated evaluation pipeline, no onboarding.',
            },
        ],
    },
];
