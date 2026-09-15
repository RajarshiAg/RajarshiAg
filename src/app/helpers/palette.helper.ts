import type { Face } from '../interfaces';
import type { ThemeMode } from '../types/theme';

/**
 * The two faces of the one material, mirroring app/styles/colors.scss.
 * Source of truth for the values: Docs/design/PALETTE.md.
 * `palette.helper.spec.ts` holds these to their contrast floors.
 */
export const FACES: Record<ThemeMode, Face> = {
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
