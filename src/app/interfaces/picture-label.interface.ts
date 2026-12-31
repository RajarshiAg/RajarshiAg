/** A small word beside a picture, placed in the picture's own -1..1 box. */
export interface PictureLabel {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  /** Scene progress at which it appears. */
  readonly from?: number;
  readonly align?: 'left' | 'center' | 'right';
  readonly big?: boolean;
}
