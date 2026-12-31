/** Where the reader's mouse is, in stage pixels. Far off stage when there is none. */
export interface FilmPointer {
  x: number;
  y: number;
  /** The light on the landing picture, which trails the mouse. */
  lightX: number;
  lightY: number;
}
