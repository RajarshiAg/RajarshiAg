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
