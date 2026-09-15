/** A run of copy. `strong` lifts the phrase to full-contrast ink; nothing here
 *  is ever rendered as HTML, so emphasis is modelled rather than markup. */
export interface Span {
  t: string;
  strong?: boolean;
}
