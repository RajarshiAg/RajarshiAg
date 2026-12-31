/** One menu entry: the scene it jumps to, and the progress at which that scene's text is up. */
export interface ChapterLink {
  label: string;
  scene: number;
  at: number;
}
