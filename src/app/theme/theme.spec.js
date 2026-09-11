import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme';
describe('ThemeService', () => {
    beforeEach(() => {
        localStorage.clear();
        document.documentElement.removeAttribute('data-theme');
        TestBed.resetTestingModule();
    });
    it('starts un-stamped, so the system setting governs', () => {
        const theme = TestBed.inject(ThemeService);
        expect(theme.mode()).toBeNull();
        expect(theme.label()).toBe('AUTO');
    });
    it('cycles system -> light -> dark -> system, stamping and persisting each', () => {
        const theme = TestBed.inject(ThemeService);
        theme.next();
        TestBed.tick();
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
        expect(localStorage.getItem('theme-mode')).toBe('light');
        theme.next();
        TestBed.tick();
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
        theme.next();
        TestBed.tick();
        expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
        expect(localStorage.getItem('theme-mode')).toBeNull();
    });
    it('reads a persisted choice back', () => {
        localStorage.setItem('theme-mode', 'dark');
        expect(TestBed.inject(ThemeService).mode()).toBe('dark');
    });
    it('renders the system face when storage is blocked', () => {
        const getItem = Storage.prototype.getItem;
        Storage.prototype.getItem = () => {
            throw new DOMException('blocked');
        };
        try {
            expect(TestBed.inject(ThemeService).mode()).toBeNull();
        }
        finally {
            Storage.prototype.getItem = getItem;
        }
    });
});
