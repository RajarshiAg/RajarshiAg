/** A picture's place on screen, in CSS pixels: its centre and half its size. */
export interface PictureBox {
  centreX: number;
  centreY: number;
  scale: number;
  /** Where the text under the picture starts, on a phone. */
  readonly textTop?: number;
}
