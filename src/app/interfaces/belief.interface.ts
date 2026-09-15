import type { Span } from './span.interface';

export interface Belief {
  claim: string;
  evidence: Span[];
}
