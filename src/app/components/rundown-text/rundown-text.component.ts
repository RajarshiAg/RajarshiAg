import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CHAPTERS } from '../../content/chapters.content';
import { STORY_LINK } from '../../content/page-links.content';
import type { RundownScene } from '../../interfaces';
import { GrainIcon } from '../grain-icon/grain-icon.component';

const PROJECTS = CHAPTERS.find(({ label }) => label === 'What I did');

/** A few projects at a glance: a number, a name and one or two lines each. */
@Component({
  selector: 'app-rundown-text',
  imports: [GrainIcon, RouterLink],
  templateUrl: './rundown-text.component.html',
  styleUrl: './rundown-text.component.scss',
})
export class RundownText {
  readonly scene = input.required<RundownScene>();

  protected readonly story = STORY_LINK.path;
  /** The full story picks up at the chapter being read here. */
  protected readonly fragment = `scene-${PROJECTS?.scene ?? 0}`;
}
