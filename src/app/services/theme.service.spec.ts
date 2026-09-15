import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    TestBed.resetTestingModule();
  });

  it('starts dark by default', () => {
    const theme = TestBed.inject(ThemeService);
    expect(theme.mode()).toBe('dark');
    expect(theme.label()).toBe('DARK');
  });

  it('cycles dark -> light -> dark, stamping and persisting each', () => {
    const theme = TestBed.inject(ThemeService);
    expect(theme.mode()).toBe('dark');

    theme.next();
    TestBed.tick();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('theme-mode')).toBe('light');
    expect(theme.label()).toBe('LIGHT');

    theme.next();
    TestBed.tick();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('theme-mode')).toBe('dark');
    expect(theme.label()).toBe('DARK');
  });

  it('reads a persisted choice back', () => {
    localStorage.setItem('theme-mode', 'light');
    expect(TestBed.inject(ThemeService).mode()).toBe('light');
  });

  it('renders the dark face when storage is blocked', () => {
    const getItem = Storage.prototype.getItem;
    Storage.prototype.getItem = () => {
      throw new DOMException('blocked');
    };
    try {
      expect(TestBed.inject(ThemeService).mode()).toBe('dark');
    } finally {
      Storage.prototype.getItem = getItem;
    }
  });
});
