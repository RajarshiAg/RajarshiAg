/** A point on a page: a scene, and how far through it. */
export interface PagePlace {
  readonly scene: number;
  readonly at: number;
}
