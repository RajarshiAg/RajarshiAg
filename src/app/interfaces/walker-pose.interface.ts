export interface WalkerPose {
  /** 0 stands, 1 walks. */
  readonly stride: number;
  /** 0..1 through the journey. */
  readonly total: number;
  /** 0 at rest, 1 under the pointer. */
  readonly hover: number;
  readonly now: number;
}
