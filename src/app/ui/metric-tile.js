import { __decorate } from "tslib";
import { Component, input } from '@angular/core';
let MetricTile = class MetricTile {
    metric = input.required();
};
MetricTile = __decorate([
    Component({
        selector: 'app-metric-tile',
        templateUrl: './metric-tile.html',
        styleUrl: './metric-tile.scss',
        host: { '[attr.data-accent]': 'metric().accent ? true : null' },
    })
], MetricTile);
export { MetricTile };
