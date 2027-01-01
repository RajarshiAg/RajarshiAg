import type { GrainIconName } from '../types/grain-icon-name';

/** One way to reach the owner, shown as a button. */
export interface ContactLink {
  readonly icon: GrainIconName;
  readonly label: string;
  /** What the button leads to, such as the address itself. */
  readonly detail: string;
  readonly href: string;
  /** Opens in a new tab. */
  readonly external?: boolean;
  /** Saves the file instead of opening it. */
  readonly download?: boolean;
}
