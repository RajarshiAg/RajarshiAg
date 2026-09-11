import { __decorate } from "tslib";
import { DOCUMENT, PLATFORM_ID, Service, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
const KEY = 'theme-mode';
const CYCLE = [null, 'light', 'dark'];
let ThemeService = class ThemeService {
    doc = inject(DOCUMENT);
    isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    mode = signal(this.read());
    /** 'AUTO' | 'LIGHT' | 'DARK' — what the footer HUD prints. */
    label = () => (this.mode() ?? 'auto').toUpperCase();
    constructor() {
        effect(() => this.apply(this.mode()));
    }
    next() {
        this.mode.set(CYCLE[(CYCLE.indexOf(this.mode()) + 1) % CYCLE.length]);
    }
    read() {
        if (!this.isBrowser)
            return null;
        try {
            const v = localStorage.getItem(KEY);
            return v === 'light' || v === 'dark' ? v : null;
        }
        catch {
            // Storage blocked. The system face is the correct fallback.
            return null;
        }
    }
    apply(mode) {
        if (!this.isBrowser)
            return;
        const root = this.doc.documentElement;
        if (mode) {
            root.setAttribute('data-theme', mode);
        }
        else {
            root.removeAttribute('data-theme');
        }
        try {
            if (mode)
                localStorage.setItem(KEY, mode);
            else
                localStorage.removeItem(KEY);
        }
        catch {
            // Nothing to do — the choice simply will not persist.
        }
    }
};
ThemeService = __decorate([
    Service()
], ThemeService);
export { ThemeService };
