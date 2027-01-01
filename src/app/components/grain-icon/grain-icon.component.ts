import { Component, computed, input } from '@angular/core';

import { GRAIN_ICONS } from '../../content/grain-icons.content';
import type { GrainIconName } from '../../types/grain-icon-name';

const CELLS = 11;
/** Size of a grain in its cell. The rest is the gap to the next. */
const GRAIN = 0.84;

/** A small icon built from the same square grains as the pictures. Decorative. */
@Component({
  selector: 'app-grain-icon',
  templateUrl: './grain-icon.component.html',
  styleUrl: './grain-icon.component.scss',
  host: { 'aria-hidden': 'true' },
})
export class GrainIcon {
  readonly name = input.required<GrainIconName>();

  protected readonly path = computed(() => {
    const rows = GRAIN_ICONS[this.name()];
    const top = (CELLS - rows.length) / 2;
    return rows
      .flatMap((row, y) =>
        Array.from(row, (cell, x) =>
          cell === '#' ? `M${x} ${y + top}h${GRAIN}v${GRAIN}h-${GRAIN}z` : '',
        ),
      )
      .join('');
  });
}
