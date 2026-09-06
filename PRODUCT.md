# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primary: recruiters and hiring managers.** Scanning for role fit, typically in under a minute, often on mobile. They need scope, seniority, domain, and impact fast, plus frictionless CV access. CV access is explicitly high-value.

**Secondary: engineering peers, interviewers, and hiring engineers.** Reading for technical depth and reasoning quality. They judge the site itself as evidence, not only its contents.

**Context of use:** the URL is cited in applications, bios, and email signatures. Visitors usually arrive already holding a name, not discovering one.

## Product Purpose

A durable professional home for Rajarshi Agarwal that demonstrates current technical capability rather than asserting it, and puts an up-to-date CV one action away.

Success is a credibility shift plus CV retrieval. Outbound contact is owner-initiated, so a contact path must exist and be obvious, but conversion is not the governing metric. Longevity and low-friction updating outrank campaign performance.

## Positioning

An AI systems architect who owns the entire arc of a problem: process analysis, domain modeling, product definition, UX, frontend, backend, DevOps, and the AI pipeline itself. The forward-deployed engineer profile — embedded with the users whose workflow is being replaced, not handed a spec.

The claim a neighboring candidate could not truthfully copy: designing and shipping a production classification and extraction system for a financial-data domain that had no prior structured representation anywhere in the industry, then owning the organization's LLM allocation, budgeting, and pricing on top of it.

## Operating Context

- Recruiter scan is short and often mobile; depth must be reachable but never blocking.
- The site is a long-lived citation, so content must age gracefully and be cheap to update.
- The site is itself the primary work sample. Its architecture, performance, and accessibility are read as evidence by the secondary audience.
- No project gallery exists to carry proof; the engineering narrative carries it instead.

## Capabilities and Constraints

- **NDA boundary is the hard constraint.** Employer work is described by problem, constraint, approach, and outcome. No internal architecture, no system names, no client names. Rajarshi is the sole authority on where this line sits and has confirmed the facts recorded here.
- **Client names are excluded by default.** ION Group's clients are the employer's, not his. Only clients ION publicly discloses on its own site may appear; none have been verified, so the working default is none.
- **Phone number is published.** Confirmed by the owner after the scraping and permanence tradeoff was raised; recruiter reach was judged worth it.
- **No showable projects.** College work is deliberately excluded as unrepresentative of current skill. Side experiments exist but are not presentable and are not to be surfaced.
- **CV PDF is pending** — to be supplied by the owner; described as not fully current.
- Never fabricate projects, metrics, testimonials, employers, or client relationships.

## Brand Commitments

- Display name: **Rajarshi Agarwal**. Pronouns: he/him (owner is indifferent to their inclusion).
- Contact surface: email, phone, GitHub, LinkedIn.
- Voice: factual and specific. Numbers are stated as measured, never rounded upward or dramatized.

## Evidence on Hand

### Experience

**ION Group — AI Systems Architect** (secondary: Full-Stack Engineer; see *Title* below). 15 January 2024 – present. First full-time role. Internal designation is "LDP Software Engineer"; ION does not assign specialist titles, and the owner is free to choose the public one.
ION is a B2B financial software and automation vendor serving large financial-sector institutions. Rajarshi works on the **auctions module of Mergermarket**, ION's market-information product: structured intelligence, news, and M&A activity, comparable in category to Bloomberg, compiled from proprietary sourcing. Mergermarket is a public ION brand and may be named; nothing below it may be.

**Samsung R&D Institute India — PRISM Research Intern.** November 2022 – October 2023.
Sequence-to-sequence models and NLP dataset creation: phoneme work for English-to-Indian-language translation, and Indian-language speech-to-text. Built a dataset from scratch, moving model accuracy from 80% to 98.6%; led a team of four fellow interns. Frame as research, not engineering leadership — the reports were peers on an internship programme.

Professional start: November 2022 (internship); full-time: January 2024. Record dates rather than durations so the page does not go stale.

### Domain owned: M&A auction intelligence

An auction is a competitive M&A sale process run to create bidder competition and raise price — costly, so used by larger companies. These processes run up to roughly two years, and private companies suppress information until late to protect their position. Signal therefore arrives as journalism, scoops, and rumor, confirmed over time. ION compiles that scattered signal into structured, trackable records of in-progress auction processes and sells them, letting clients act on a sale before its outcome — a deal, IPO, continuation fund, leveraged transaction, or bankruptcy — is public.

No competitor structures this domain. There was consequently no prior art for what to model or how, which is the gap Rajarshi was brought in to close.

The structured record lives in the **auctions module** of Mergermarket. Never write "options" — to a finance reader that means derivatives.

### What he did

Analyzed the incumbent analyst workflow directly — including performing the data-structuring work himself to understand the analysts' pain — ran value stream mapping to locate bottlenecks, then designed the replacement system end to end: sourcing, triage, and extraction.

Personally covered analysis, product definition, domain/data modeling, UI/UX, frontend, backend, DevOps, model provisioning on EC2, and the full LangGraph pipeline. Migrated the stack off Promptflow.

### Title

Primary: **AI Systems Architect** — defensible on the shared LangGraph platform, the onboarding gate, and cost/data governance.
Secondary: **Full-Stack Engineer** — equally accurate, and carried by the two production applications below.

Both are recorded in `profile.yaml` as swappable variants so the headline can be matched to a job profile. The hero states one title, never two joined by an ampersand — a stacked title reads as hedging, and the full-stack claim is stronger when the systems table proves it than when the masthead asserts it.

### Systems owned

| System | Stack | Ownership |
| --- | --- | --- |
| **Mergermarket** — client-facing market-intelligence product | Node backend, React frontend | Owns the **auctions module** within it |
| **Auctions CMS** — separate production application, the analyst-facing system | Angular 20 frontend, Node backend | Owns it; wrote ~90% of both frontend and backend |
| **Auctions data microservice** — database access layer, backend + Swagger | .NET / C# | Does not own; contributed ~20% |
| **Auction classification** — triage pipeline | Python, Promptflow | Wrote the main pipeline and supporting scripts. Multi-project monorepo; infrastructure owned by another team |
| **Shared LangGraph platform** — company-wide successor to Promptflow, which is end-of-life | Node / TypeScript (Next-TS) | **Designed, built, and owns it.** Multi-repo: a central repo providing everything common across projects, plus a template repo teams clone to start or migrate. Built the auction extraction project on it |
| **Financial extraction pipeline** | — | Built independently, alongside the main work; now serving multiple other domains and products company-wide |

**Data layer:** PostgreSQL for tabular stores · ChromaDB for vector storage · Redis for request management.

### Model selection and governance

Began on the requesting side, working with Llama-3.1-70B-Instruct, Qwen-3-32B, Qwen-3-30B-A3B, and Qwen-2-GTE-1.5B.

Extraction exposed the ceiling of that class. Prompt and context engineering could not fix failures that were model limitations rather than instruction problems: the model losing track of a decision it had itself made before producing output, or reading a negation as an assertion. He benchmarked alternatives on AWS Bedrock and moved to **RedHat AI's FP8-quantized Gemma 4 31B Instruct**.

The switch surfaced the real organizational problem: no free instance existed to move to, and projects on the existing instances had no automated evaluation pipelines, so changing models cost days of manual effort per project. He took ownership of the layer rather than routing around it, and now governs:

- Cost and scaling across LLM instances.
- Onboarding for the small-to-medium model archetype, and routing teams that need a larger class elsewhere.
- **An evaluation-pipeline requirement as a condition of onboarding** — so model migration stays cheap instead of recreating the problem.

Spend governed *(cleared for publication)*: **~$24k/month**, up from ~$3k when he took it over a month prior (August 2026). Larger instances are still to be established; the eventual figure is unknown, and fewer projects will need that class. Record as a trajectory with its date, not a static number.

### Measured outcomes

- **Triage: 100% automated.** No work item requires a human to classify it.
- **Creation, by band of the auto-triaged volume:** 40% auto-created with no human in the loop and no verification · 30% auto-created, then quality-checked · 30% AI-assisted, requiring human verification before creation.
- **Time to First Value: 31 minutes → 3.1 minutes of analyst time per item** — 10% of the original. Measured as human time invested only; AI processing time is excluded, and this must be stated wherever the number appears.
  *Supersedes the CV's "31 → 11 minutes", which reflects an earlier state of the system. Update the CV.*
- **Scale (cleared for publication):** ~3,000 input items/day, triaged and processed into ~150 auction records/day. ~12,000 auction records held. Six analysts cover the entire globe.
- **Coverage expanded while the team shrank** — from UK/DACH + US to NA + EMEA + APAC, with the analyst team going from 8 to 6, and speed and quality both improving. *Publish the shrink, never the reasons: one was a layoff and one a maternity leave. Those are other people's circumstances and are not ours to put on a web page.*
- Triage classification pipeline: **99% recall, 97% precision** — current, achieved on 2024-era LLMs.
  *LinkedIn still states 97% / 95% and "94% of data triage". Both are stale; update LinkedIn and the CV to match.*
- Extraction pipeline: in production, ~90% reduction in time to complete; still in active development.
- Analysts reallocated from manual entry to quality assurance and derived products such as digest reports.

### Wider scope at ION

- **Financial extraction pipeline** — extracts EBITDA, revenue, and related figures from articles; built alongside his main remit and now serving multiple other domains and products company-wide.
- **LLM and data governance** — owns model allocation across teams, budgeting, internal pricing, scaling, and the evaluation-pipeline gate on onboarding. See *Model selection and governance* above.
- **Company-wide design authority** — the go-to person for planning any new extraction, classification, or AI initiative.
- **AI SDLC workflow** *(personal project, not ION work — must be labelled as such wherever it appears)* — designed a workflow ION's AI engineering teams use, keeping the engineer in the driving seat: focused human planning, spec and PRD preparation, and AI-checked consistency up front, followed by largely unattended implementation at senior-developer quality. Delivers **up to 60% reduction in AI cost — measured**, with correctness pushed into the first iteration rather than into days of debugging. Shared with colleagues, who report doing materially more with it but have not measured the effect; that stays anecdotal and unpublished as a number.

### Technical POV

Any pipeline that requires ongoing developer maintenance to stay correct is incomplete. A modern AI system should learn from its own corrections. Currently designing a reinforcement loop in which analyst feedback becomes durable rules and learnings, so the pipeline stops repeating known mistakes.

### Skills claimed with depth

**Model work (depth in the base, not the day job):** fine-tuning and LoRA adapter training · hyperparameter tuning · classical ML (Random Forest, Gradient Boosting) alongside LLMs · evaluation and measurement discipline.
**Systems:** AI agentic and multi-agent systems · AI pipeline architecture · LangGraph · LangChain · Promptflow · AI orchestration · AI cost management and budgeting · model provisioning · classification and extraction pipelines.
**Product delivery:** ownership of two production applications end to end (Angular 20 + Node CMS; React + Node client product module) · platform engineering (shared LangGraph substrate, template-repo onboarding) · forward-deployed engineering and process analysis (VSM) · full-stack across UI/UX, frontend, backend, and DevOps.

The job is AI systems architecture across a broad remit: system design authority, model/cost governance, and data governance. Model training (LoRA, hyperparameter tuning) is depth in the base, not the day job — visible as capability, never as the framing of the role.

### Education

- **IIT Kharagpur** — Executive Post-Graduate Programme, Generative AI and Agentic AI. May 2026 – February 2027; in progress, concurrent with full-time work. Not yet on the CV; the CV needs updating to match.
- **SRM Institute of Science and Technology**, Chennai — B.Tech, Computer Science Engineering (Big Data Analytics specialization). October 2020 – April 2024. Academic Scholar 2020–21; Best Student Award, 2020–2024 batch.

School-level entries on LinkedIn (S R Global School, Jaipur) do not belong on the site.

### Direction

Targeting forward-deployed engineer, AI architect, and equivalent roles — continuous with current scope rather than a pivot.

### Absences future work must not fill

No public projects. No open-source contributions. No writing, talks, or conference activity. No testimonials, press, or named customers. No public metrics beyond those recorded above.

## Product Principles

1. **The artifact is the argument.** With no project gallery, the site's own engineering — SSR, performance, accessibility, interaction craft — carries the technical claim. Build quality is not decoration here; it is the evidence.
2. **Depth without gatekeeping.** A recruiter must extract role, seniority, domain, and CV in under a minute; an engineer must be able to keep reading for ten. Neither audience pays for the other's needs.
3. **Sanitized, never vague.** The NDA constrains identifiers, not substance. Every claim states a real problem, constraint, approach, and measured outcome.
4. **Numbers as measured.** Metrics appear exactly as recorded, with their conditions attached. No rounding upward, no dramatizing, no implied causation.
5. **Built to be cited for years.** Content ages gracefully and updates cheaply. Dates over durations, structure over of-the-moment framing.

## Accessibility & Inclusion

WCAG 2.2 AA minimum, enforced. Must pass AXE checks, including focus management, colour contrast, and ARIA correctness — a standing repository requirement, and consistent with the site functioning as a work sample.
