import {
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { HeroDither } from '../../components/hero-dither/hero-dither.component';
import { AmbientLayer } from '../../components/ambient-layer/ambient-layer.component';
import { Cursor } from '../../components/cursor/cursor.component';
import { ThemeService } from '../../services/theme.service';
import { PROFILE } from '../../content/profile.generated.content';

export type FontPresetId =
  | 'telma'
  | 'panchang'
  | 'technor'
  | 'dancing-script'
  | 'boxing'
  | 'rosaline'
  | 'chillax'
  | 'chubbo';

export type NameEffectId =
  | 'word-tilt'
  | 'letter-spring'
  | 'letter-tilt'
  | 'letter-wave'
  | 'letter-flash'
  | 'letter-float'
  | 'none';

export type ViewModeId = 'interactive' | 'split' | 'matrix';

export interface FontPreset {
  id: FontPresetId;
  name: string;
  source: string;
  category: string;
  description: string;
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  weight: number;
}

export interface NameEffect {
  id: NameEffectId;
  name: string;
  tag: string;
  description: string;
}

@Component({
  selector: 'app-lab',
  imports: [RouterLink, HeroDither, AmbientLayer, Cursor],
  templateUrl: './lab.container.html',
  styleUrl: './lab.container.scss',
})
export class Lab {
  readonly profile = PROFILE;
  readonly nameLines = PROFILE.identity.name.split(' ');

  private readonly theme = inject(ThemeService);
  readonly themeLabel = this.theme.label;
  readonly themeMode = this.theme.mode;

  readonly pageRevealed = signal(true);

  // Fixed design system decisions per user direction:
  readonly fixedSecondaryFont = "'Outfit', system-ui, sans-serif";
  readonly fixedMonoFont = "'JetBrains Mono', monospace";
  readonly fixedTracking = '0.015em'; // Balanced letter-spacing
  readonly fixedLeading = '1.14';    // Balanced line-height
  readonly fixedLayout = 'architectural-slash'; // Architectural Slash + 28px Lede

  // Active selectable prototype controls:
  readonly selectedFont = signal<FontPresetId>('dancing-script');
  readonly selectedEffect = signal<NameEffectId>('word-tilt');
  readonly viewMode = signal<ViewModeId>('interactive');
  readonly labDrawerOpen = signal(true);
  readonly copiedNotification = signal(false);

  // The 8 Requested Main Font Options (Outfit fixed for secondary)
  readonly fontPresets: FontPreset[] = [
    {
      id: 'telma',
      name: 'Telma',
      source: 'Fontshare',
      category: 'Flared Script-Grotesque Hybrid',
      description:
        'Voluptuous high-contrast flared strokes with heavy italicized punch and expressive organic loops.',
      displayFont: "'Telma', sans-serif",
      bodyFont: "'Outfit', system-ui, sans-serif",
      monoFont: "'JetBrains Mono', monospace",
      weight: 900,
    },
    {
      id: 'panchang',
      name: 'Panchang',
      source: 'Fontshare',
      category: 'Ultra-Wide Geometric Slab',
      description:
        'Commanding ultra-wide horizontal architecture with massive character bowls and heavyweight structural punch.',
      displayFont: "'Panchang', sans-serif",
      bodyFont: "'Outfit', system-ui, sans-serif",
      monoFont: "'JetBrains Mono', monospace",
      weight: 800,
    },
    {
      id: 'technor',
      name: 'Technor',
      source: 'Fontshare',
      category: 'Wide Technical Grotesque',
      description:
        'Raw, wide engineering letterforms with technical chamfered curves and high-impact futuristic presence.',
      displayFont: "'Technor', sans-serif",
      bodyFont: "'Outfit', system-ui, sans-serif",
      monoFont: "'JetBrains Mono', monospace",
      weight: 900,
    },
    {
      id: 'dancing-script',
      name: 'Dancing Script',
      source: 'Fontshare',
      category: 'Fluid Calligraphic Script',
      description:
        'Lively flowing cursive strokes with natural bouncing baselines and sweeping, effortless curved loops.',
      displayFont: "'Dancing Script', cursive",
      bodyFont: "'Outfit', system-ui, sans-serif",
      monoFont: "'JetBrains Mono', monospace",
      weight: 700,
    },
    {
      id: 'boxing',
      name: 'Boxing',
      source: 'Fontshare',
      category: 'Heavyweight Block Slab',
      description:
        'Low-slung, ultra-wide slab characterforms with brutalist geometric arches and massive horizontal presence.',
      displayFont: "'Boxing', sans-serif",
      bodyFont: "'Outfit', system-ui, sans-serif",
      monoFont: "'JetBrains Mono', monospace",
      weight: 400,
    },
    {
      id: 'rosaline',
      name: 'Rosaline',
      source: 'Fontshare',
      category: 'High-Contrast Luxury Script',
      description:
        'Dramatically slanted calligraphic elegance with delicate upstrokes, muscular downstrokes, and luxury polish.',
      displayFont: "'Rosaline', cursive",
      bodyFont: "'Outfit', system-ui, sans-serif",
      monoFont: "'JetBrains Mono', monospace",
      weight: 400,
    },
    {
      id: 'chillax',
      name: 'Chillax',
      source: 'Fontshare (Kept Choice)',
      category: 'Curvy Wide Modernist',
      description:
        'Smooth, relaxed geometric display sans with sweeping wide curves and an airy, fluid hook on "j".',
      displayFont: "'Chillax', sans-serif",
      bodyFont: "'Outfit', system-ui, sans-serif",
      monoFont: "'JetBrains Mono', monospace",
      weight: 700,
    },
    {
      id: 'chubbo',
      name: 'Chubbo',
      source: 'Fontshare',
      category: 'Bulbous Heavyweight Curves',
      description:
        'Fleshy, voluptuous rounded letterforms with bulbous circular curves and a deeply curved hook on "j".',
      displayFont: "'Chubbo', sans-serif",
      bodyFont: "'Outfit', system-ui, sans-serif",
      monoFont: "'JetBrains Mono', monospace",
      weight: 700,
    },
  ];

  // Cursor Interactions (Whole Word & Per-Letter, Zero Permanent Glow)
  readonly nameEffects: NameEffect[] = [
    {
      id: 'word-tilt',
      name: 'Kinetic 3D Tilt (Whole Word · Final Choice)',
      tag: 'Final Choice · Whole Word',
      description:
        'Whole word tilts and lifts smoothly in 3D perspective following your cursor position across the word, keeping cursive connections 100% intact.',
    },
    {
      id: 'letter-spring',
      name: 'Per-Letter Elastic Spring Pop',
      tag: 'Recommended · Per-Letter',
      description:
        'At rest: solid, clean typography. Hovering each letter causes that specific character to spring up elastically (translateY -9px, scale 1.14) with a snappy bounce and warm accent ink. Adjacent letters stay resting.',
    },
    {
      id: 'letter-tilt',
      name: 'Per-Letter Kinetic 3D Tilt',
      tag: 'Tactile Physics · Per-Letter',
      description:
        'Each letter acts as an independent tactile keycap, tilting in 3D perspective to follow your cursor angle as you touch it, snapping back cleanly on pointer exit.',
    },
    {
      id: 'letter-wave',
      name: 'Per-Letter Ripple Wave Cascade',
      tag: 'Fluid Ripple · Per-Letter',
      description:
        'Sweeping your pointer across the letters triggers a fluid wave ripple that propagates dynamically through adjacent characters.',
    },
    {
      id: 'letter-flash',
      name: 'Per-Letter Duotone Accent Flash',
      tag: 'Sharp Minimalist · Per-Letter',
      description:
        'Crisp graphic reaction: touching a letter instantly flashes its color to warm accent amber with zero blur, glow, or movement.',
    },
    {
      id: 'letter-float',
      name: 'Per-Letter Proximity Float',
      tag: 'Magnetic Lift · Per-Letter',
      description:
        'Letters smoothly lift and lean towards your cursor as you glide across the name, returning instantly to their exact baseline on mouseleave.',
    },
    {
      id: 'none',
      name: 'Static Pure Typography',
      tag: 'No Interaction',
      description: 'Clean solid typography with zero movement or hover effects.',
    },
  ];

  readonly activeFont = computed(() => {
    return this.fontPresets.find((f) => f.id === this.selectedFont()) ?? this.fontPresets[0];
  });

  readonly activeEffect = computed(() => {
    return this.nameEffects.find((e) => e.id === this.selectedEffect()) ?? this.nameEffects[0];
  });

  readonly parsedCredentials = computed(() => {
    const raw = this.profile.identity.credentials;
    const parts = raw.split(/\s*·\s*/);
    return {
      lead: parts[0] || raw,
      tokens: parts.slice(1),
    };
  });

  readonly choiceSummary = computed(() => {
    return `[Selected Choice]: Main Font: "${this.activeFont().name}", Effect: "${this.activeEffect().name}" (Outfit Secondary, Architectural Slash + 28px Lede, Balanced Spacing & Height Fixed)`;
  });

  constructor() {
    const titleService = inject(Title);
    const metaService = inject(Meta);
    titleService.setTitle(`Hero Prototype Lab — ${this.profile.identity.name}`);
    metaService.updateTag({
      name: 'description',
      content: 'Interactive prototype lab to test main fonts and per-letter effects.',
    });
  }

  getWordChars(word: string): string[] {
    return word.split('');
  }

  cycleTheme(): void {
    this.theme.next();
  }

  setFont(id: FontPresetId): void {
    this.selectedFont.set(id);
  }

  setEffect(id: NameEffectId): void {
    this.selectedEffect.set(id);
  }

  setViewMode(mode: ViewModeId): void {
    this.viewMode.set(mode);
  }

  toggleLabDrawer(): void {
    this.labDrawerOpen.update((open) => !open);
  }

  onCharPointerMove(event: PointerEvent): void {
    const target = event.currentTarget as HTMLElement | null;
    if (!target) return;
    const rect = target.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const normX = ((x / rect.width) - 0.5) * 2;
      const normY = ((y / rect.height) - 0.5) * 2;
      target.style.setProperty('--char-tilt-x', `${-normY * 18}deg`);
      target.style.setProperty('--char-tilt-y', `${normX * 20}deg`);
      target.style.setProperty('--char-trans-x', `${normX * 4}px`);
      target.style.setProperty('--char-trans-y', `${normY * 3}px`);
    }
  }

  onCharPointerLeave(event: PointerEvent): void {
    const target = event.currentTarget as HTMLElement | null;
    if (!target) return;
    target.style.removeProperty('--char-tilt-x');
    target.style.removeProperty('--char-tilt-y');
    target.style.removeProperty('--char-trans-x');
    target.style.removeProperty('--char-trans-y');
  }

  onWordPointerMove(event: PointerEvent): void {
    const target = event.currentTarget as HTMLElement | null;
    if (!target) return;
    const rect = target.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const normX = ((x / rect.width) - 0.5) * 2;
      const normY = ((y / rect.height) - 0.5) * 2;
      target.style.setProperty('--word-tilt-x', `${-normY * 16}deg`);
      target.style.setProperty('--word-tilt-y', `${normX * 18}deg`);
      target.style.setProperty('--word-trans-x', `${normX * 6}px`);
      target.style.setProperty('--word-trans-y', `${normY * 4}px`);
    }
  }

  onWordPointerLeave(event: PointerEvent): void {
    const target = event.currentTarget as HTMLElement | null;
    if (!target) return;
    target.style.removeProperty('--word-tilt-x');
    target.style.removeProperty('--word-tilt-y');
    target.style.removeProperty('--word-trans-x');
    target.style.removeProperty('--word-trans-y');
  }

  copySummary(): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(this.choiceSummary());
      this.copiedNotification.set(true);
      setTimeout(() => this.copiedNotification.set(false), 2400);
    }
  }
}
