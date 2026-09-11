/** A run of copy. `strong` lifts the phrase to full-contrast ink; nothing here
 *  is ever rendered as HTML, so emphasis is modelled rather than markup. */
export interface Span {
  t: string;
  strong?: boolean;
}

export interface Lede {
  head: string;
  em: string;
  tail: string;
}

export interface Beat {
  key: string;
  parts: Span[];
}

/**
 * A published figure.
 *
 * `before` is `null` where no truthful baseline exists — the tile then shows the
 * value alone and says so in its condition, rather than inventing a zero
 * (BRIEF.md §5).
 *
 * `condition` is NOT optional. Every time-saving figure has to state that it
 * measures human analyst time only; making the field mandatory means the
 * condition cannot be lost by omission (PRODUCT.md, "Numbers as measured").
 */
export interface Metric {
  label: string;
  before: string | null;
  after: string;
  suffix?: string;
  condition: string;
  accent?: boolean;
}

export interface Episode {
  id: string;
  when: string;
  title: string;
  role: string;
  lede: Lede;
  beats: Beat[];
  stack: string[];
  metrics: Metric[];
}

export interface Belief {
  claim: string;
  evidence: Span[];
}

export interface Profile {
  identity: {
    name: string;
    headline: string;
    headlineVariants: string[];
    credentials: string;
    subhead: string;
    location: string;
    pronouns: string | null;
  };
  contact: {
    email: string;
    phone: string;
    linkedin: string;
    github: string;
    website: string | null;
  };
  cv: string;
  meta: {
    siteTitle: string;
    description: string;
    canonicalUrl: string | null;
  };
}
