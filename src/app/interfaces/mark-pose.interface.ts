export interface MarkPose {
  /** 0 is the play triangle, 1 the pause bars. */
  readonly morph: number;
  /** 0..1 through the journey. */
  readonly total: number;
  /** 0 at rest, 1 under the pointer. */
  readonly hover: number;
  readonly now: number;
}
