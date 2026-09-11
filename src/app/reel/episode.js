import { __decorate } from "tslib";
import { Component, computed, input, output } from '@angular/core';
import { MetricTile } from '../ui/metric-tile';
let EpisodeCard = class EpisodeCard {
    episode = input.required();
    index = input.required();
    total = input.required();
    open = input.required();
    skipped = input.required();
    last = input.required();
    /** Collapse without animating, because this episode is off-screen. */
    instant = input(false);
    headPressed = output();
    skipPressed = output();
    nextPressed = output();
    mark = computed(() => `${String(this.index() + 1).padStart(2, '0')} / ${String(this.total()).padStart(2, '0')}`);
    bodyId = computed(() => `ep-body-${this.episode().id}`);
};
EpisodeCard = __decorate([
    Component({
        selector: 'app-episode',
        imports: [MetricTile],
        templateUrl: './episode.html',
        styleUrl: './episode.scss',
        host: {
            class: 'ep',
            '[attr.data-open]': 'open()',
            '[attr.data-skipped]': 'skipped()',
            '[attr.data-instant]': 'instant()',
        },
    })
], EpisodeCard);
export { EpisodeCard };
