/** One scene's stretch of the page, measured whenever the layout changes. */
export interface SceneTrack {
  readonly element: HTMLElement;
  /** Page position, in pixels, at which the scene starts to play. */
  top: number;
  /** Pixels of scroll the scene plays over. */
  length: number;
  /** 0..1 through the scene, as the page shows it. */
  progress: number;
}
