import { __decorate } from "tslib";
import { Component, DestroyRef, afterNextRender, computed, inject, viewChild } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Reel } from '../reel/reel';
import { SectionRule } from '../ui/section-rule';
import { MetricTile } from '../ui/metric-tile';
import { Hud } from '../ui/hud';
import { Cursor } from '../motion/cursor';
import { initSmoothScroll } from '../motion/smooth-scroll';
import { ScrollPort } from '../motion/scroll-port';
import { BELIEFS } from '../content/beliefs';
import { HERO_FIGURES, IMPACT } from '../content/impact';
import { PROFILE } from '../content/profile.generated';
let Page = class Page {
    profile = PROFILE;
    beliefs = BELIEFS;
    heroFigures = HERO_FIGURES;
    impact = IMPACT;
    nameLines = PROFILE.identity.name.split(' ');
    reel = viewChild.required(Reel);
    episodeMark = computed(() => this.reel().mark());
    constructor() {
        const destroyRef = inject(DestroyRef);
        inject(Title).setTitle(`${PROFILE.identity.name} — ${PROFILE.identity.headline}`);
        inject(Meta).updateTag({ name: 'description', content: PROFILE.meta.description });
        const scroll = inject(ScrollPort);
        afterNextRender(() => initSmoothScroll(destroyRef, scroll));
    }
};
Page = __decorate([
    Component({
        selector: 'app-page',
        imports: [Reel, SectionRule, MetricTile, Hud, Cursor],
        templateUrl: './page.html',
        styleUrl: './page.scss',
    })
], Page);
export { Page };
