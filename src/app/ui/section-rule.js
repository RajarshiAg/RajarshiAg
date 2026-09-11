import { __decorate } from "tslib";
import { Component, input } from '@angular/core';
import { Reveal } from '../motion/reveal';
let SectionRule = class SectionRule {
    label = input.required();
    note = input('');
};
SectionRule = __decorate([
    Component({
        selector: 'app-section-rule',
        imports: [Reveal],
        templateUrl: './section-rule.html',
        styleUrl: './section-rule.scss',
    })
], SectionRule);
export { SectionRule };
