import type { Figure } from './figure.interface';

interface Headed {
  readonly headline: string;
}

export interface HeroScene extends Headed {
  readonly kind: 'hero';
  readonly title: string;
  readonly otherTitles: string;
  readonly subhead: string;
}

/** How Rajarshi works, one belief a scene. */
export interface BeliefScene extends Headed {
  readonly kind: 'belief';
  readonly evidence: string;
}

/** Opens a chapter with its name alone. */
export interface TitleScene extends Headed {
  readonly kind: 'title';
  /** The largest size on a phone, in pixels. */
  readonly phoneSize: number;
}

export interface EpisodeScene extends Headed {
  readonly kind: 'episode';
  readonly role: string;
  /** Two or three short paragraphs, read one at a time. */
  readonly beats: readonly string[];
  readonly figures: readonly Figure[];
}

/** One claim, the evidence for it and its figures. */
export interface ProofScene extends Headed {
  readonly kind: 'proof';
  readonly role: string;
  readonly evidence: string;
  readonly figures: readonly Figure[];
}

export interface AboutScene extends Headed {
  readonly kind: 'about';
  readonly role: string;
  readonly evidence: string;
  readonly learning: string;
  readonly figures: readonly Figure[];
}

export interface ContactScene extends Headed {
  readonly kind: 'contact';
}

/** A few projects at a glance, numbered on from the scene before. */
export interface RundownScene extends Headed {
  readonly kind: 'rundown';
  /** Number of the first project. */
  readonly start: number;
  readonly projects: readonly { readonly name: string; readonly line: string }[];
  /** The way on to every project in full, after the last of them. */
  readonly more?: string;
}

export type SceneContent =
  | HeroScene
  | BeliefScene
  | TitleScene
  | EpisodeScene
  | ProofScene
  | RundownScene
  | AboutScene
  | ContactScene;
