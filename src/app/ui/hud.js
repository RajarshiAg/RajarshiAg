import { __decorate } from "tslib";
import { Component, DestroyRef, afterNextRender, inject, input, signal } from '@angular/core';
import { ThemeService } from '../theme/theme';
/**
 * Footer HUD (BRIEF.md §6). Footer only — the header never repeats it.
 */
let Hud = class Hud {
    episodeMark = input.required();
    theme = inject(ThemeService);
    themeLabel = this.theme.label;
    scroll = signal(0);
    constructor() {
        const destroyRef = inject(DestroyRef);
        afterNextRender(() => {
            let queued = false;
            const measure = () => {
                queued = false;
                const max = document.documentElement.scrollHeight - innerHeight;
                this.scroll.set(max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0);
            };
            const onScroll = () => {
                if (queued)
                    return;
                queued = true;
                requestAnimationFrame(measure);
            };
            measure();
            addEventListener('scroll', onScroll, { passive: true });
            addEventListener('resize', onScroll, { passive: true });
            destroyRef.onDestroy(() => {
                removeEventListener('scroll', onScroll);
                removeEventListener('resize', onScroll);
            });
        });
    }
    cycleTheme() {
        this.theme.next();
    }
};
Hud = __decorate([
    Component({
        selector: 'app-hud',
        templateUrl: './hud.html',
        styleUrl: './hud.scss',
    })
], Hud);
export { Hud };
