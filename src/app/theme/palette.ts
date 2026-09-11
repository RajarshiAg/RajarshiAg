/**
 * The two faces of the one material, mirroring src/styles.scss.
 * Source of truth for the values: Docs/design/PALETTE.md.
 * `palette.spec.ts` holds these to their contrast floors.
 */
export interface Face {
  ground: string;
  surface: string;
  edge: string;
  fg: string;
  fgDim: string;
  accent: string;
}

export const FACES: Record<'light' | 'dark', Face> = {
  light: {
    ground: '#E1D9C1',
    surface: '#EBE8E2',
    edge: '#7E7468',
    fg: '#0E0E0E',
    fgDim: '#59544A',
    accent: '#745026',
  },
  dark: {
    ground: '#0E0E0E',
    surface: '#17150F',
    edge: '#70665A',
    fg: '#EDE7D6',
    fgDim: '#A29A87',
    accent: '#CB9C5E',
  },
};
