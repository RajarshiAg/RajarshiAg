/**
 * One face of the single material — the six tokens a theme resolves to.
 * Source of truth for the values: Docs/design/PALETTE.md.
 */
export interface Face {
  ground: string;
  surface: string;
  edge: string;
  fg: string;
  fgDim: string;
  accent: string;
}
