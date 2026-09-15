import type { Beat } from './beat.interface';
import type { Lede } from './lede.interface';
import type { Metric } from './metric.interface';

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
