import type { SceneKind } from '../types/scene-kind';
import type { ChapterLink } from './chapter-link.interface';
import type { PageLink } from './page-link.interface';
import type { SceneContent } from './scene-content.interface';
import type { ScenePicture } from './scene-picture.interface';
import type { SceneTiming } from './scene-timing.interface';

/** Everything that sets one page of scenes apart from another. */
export interface StoryPage {
  readonly title: string;
  readonly description: string;
  readonly path: string;
  readonly scenes: readonly SceneContent[];
  /** The picture behind each scene, in the same order. */
  readonly pictures: readonly ScenePicture[];
  readonly timing: Readonly<Record<SceneKind, SceneTiming>>;
  /** The menu's links, in page order. The last one is the contact scene. */
  readonly chapters: readonly ChapterLink[];
  /** The menu's way to the other page. */
  readonly other: PageLink;
}
