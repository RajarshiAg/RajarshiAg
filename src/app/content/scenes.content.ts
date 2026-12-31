import type { SceneKind } from '../types/scene-kind';

/** Scroll length of each kind of scene, in screens. */
export const SCENE_SPANS: Readonly<Record<SceneKind, number>> = {
  hero: 1.2,
  belief: 1.5,
  title: 1.2,
  episode: 2.1,
  proof: 1.5,
  about: 2.1,
  contact: 0.9,
};

/** Every scene, in page order. */
export const SCENES: readonly { readonly kind: SceneKind; readonly headline: string }[] = [
  { kind: 'hero', headline: 'Rajarshi Agarwal' },
  { kind: 'belief', headline: 'Do the job by hand before you automate it.' },
  { kind: 'belief', headline: 'Cheapest filter first. Agents are the last resort.' },
  { kind: 'belief', headline: 'Measure the human’s time, not the machine’s.' },
  { kind: 'belief', headline: 'A model you cannot swap out is a model you are stuck with.' },
  { kind: 'title', headline: 'What I did' },
  { kind: 'episode', headline: 'Nobody had structured this domain before.' },
  { kind: 'episode', headline: 'Built the workspace before the automation.' },
  { kind: 'episode', headline: 'Is this an auction? No human has to decide.' },
  { kind: 'episode', headline: 'Promptflow hit end of life. Somebody had to build the successor.' },
  { kind: 'episode', headline: 'Figures out of prose, not tables.' },
  { kind: 'episode', headline: 'One pipeline, then other people asked for it.' },
  { kind: 'episode', headline: 'No evaluation pipeline, no onboarding.' },
  { kind: 'episode', headline: 'New domain, two weeks, and a team to lead.' },
  { kind: 'title', headline: 'The impact' },
  { kind: 'proof', headline: 'Half an hour of analyst time became three minutes.' },
  { kind: 'proof', headline: 'Most records no longer wait for a person.' },
  { kind: 'proof', headline: 'More of the world, with a smaller team.' },
  { kind: 'about', headline: 'Buried in documents? I build the AI that reads them.' },
  { kind: 'proof', headline: 'Before agents, I worked on speech.' },
  { kind: 'proof', headline: 'Plan it carefully. Then let it run.' },
  { kind: 'contact', headline: 'Let’s talk.' },
];
