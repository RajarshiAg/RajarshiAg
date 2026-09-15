import type { Metric } from './metric.interface';
import type { Span } from './span.interface';

/**
 * A piece of work in §03 that is not an episode.
 *
 * `attribution` is NOT optional. PRODUCT.md requires the AI SDLC workflow to be
 * labelled a personal project "wherever it appears", and the cost of getting
 * that wrong is that a reader credits ION with it. Making the field mandatory
 * means no entry can be published without someone deciding whose work it was.
 */
export interface AboutEntry {
  id: string;
  title: string;
  /**
   * Dates, never durations — PRODUCT.md, so the page cannot go stale. `null`
   * where PRODUCT.md records no date: the alternative is inventing one, which
   * CLAUDE.md forbids outright.
   */
  when: string | null;
  attribution: string;
  body: Span[];
  metrics: Metric[];
}
