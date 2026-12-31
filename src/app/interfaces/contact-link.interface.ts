/** One way to reach the owner: a link in the closing scene. */
export interface ContactLink {
  readonly label: string;
  readonly href: string;
  /** Opens in a new tab. */
  readonly external?: boolean;
  /** Saves the file instead of opening it. */
  readonly download?: boolean;
}
