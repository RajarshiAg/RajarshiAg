import type { Span } from './span.interface';

export interface Beat {
  key: string;
  parts: Span[];
}
