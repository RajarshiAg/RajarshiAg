import type { ActiveSection } from './active-section.interface';

/**
 * A region of the page the footer HUD can name, and the element that bounds it.
 * `parts` subdivide it — the reel's episodes — and are read the same way.
 */
export interface TrackedSection extends ActiveSection {
  el: HTMLElement;
  parts?: readonly TrackedSection[];
}
