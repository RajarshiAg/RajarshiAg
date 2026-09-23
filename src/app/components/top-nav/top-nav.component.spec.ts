import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TopNav } from './top-nav.component';
import { ScrollPort } from '../../services/scroll-port.service';
import { ThemeService } from '../../services/theme.service';
import { HERO_TARGET, NAV_LINKS } from '../../content/nav.content';
import { PROFILE } from '../../content/profile.generated.content';

describe('TopNav', () => {
  let fixture: ComponentFixture<TopNav>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TopNav] }).compileComponents();
    fixture = TestBed.createComponent(TopNav);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  afterEach(() => {
    document.getElementById('nav-spec-target')?.remove();
  });

  it('leads with the name, linking back to the hero', () => {
    const name = el.querySelector('.name') as HTMLAnchorElement;
    expect(name.textContent?.trim()).toBe(PROFILE.identity.name);
    expect(name.getAttribute('href')).toBe(`#${HERO_TARGET}`);
  });

  it('links every section but the hero, in page order', () => {
    const links = [...el.querySelectorAll<HTMLAnchorElement>('.link')];
    expect(links.map((a) => a.textContent?.trim())).toEqual(NAV_LINKS.map((l) => l.label));
    expect(links.map((a) => a.getAttribute('href'))).toEqual(NAV_LINKS.map((l) => `#${l.target}`));
  });

  it('scrolls through the port and hands focus to the section', () => {
    const section = document.createElement('section');
    section.id = 'nav-spec-target';
    section.tabIndex = -1;
    document.body.append(section);

    const to = vi.spyOn(TestBed.inject(ScrollPort), 'to').mockImplementation(() => {});
    const event = new MouseEvent('click', { cancelable: true });

    fixture.componentInstance.go(event, section.id);

    expect(to).toHaveBeenCalledWith(section);
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(section);
  });

  it('leaves the native jump alone when the target is missing', () => {
    const event = new MouseEvent('click', { cancelable: true });
    fixture.componentInstance.go(event, 'nowhere');
    expect(event.defaultPrevented).toBe(false);
  });

  it('cycles the theme through the service', () => {
    const theme = TestBed.inject(ThemeService);
    const before = theme.mode();

    (el.querySelector('.theme') as HTMLButtonElement).click();

    expect(theme.mode()).not.toBe(before);
    expect(fixture.componentInstance.themeLabel()).toBe(theme.mode().toUpperCase());
  });

  describe('phone menu', () => {
    const toggle = () => el.querySelector('.menu-toggle') as HTMLButtonElement;
    const menu = () => el.querySelector('#nav-menu') as HTMLElement;

    it('starts closed, and says so', () => {
      expect(toggle().getAttribute('aria-expanded')).toBe('false');
      expect(toggle().getAttribute('aria-controls')).toBe(menu().id);
      expect(menu().classList).not.toContain('open');
    });

    it('holds the section links and the theme toggle', () => {
      expect(menu().querySelectorAll('.link').length).toBe(NAV_LINKS.length);
      expect(menu().querySelector('.theme')).not.toBeNull();
    });

    it('opens and closes from its button', () => {
      toggle().click();
      fixture.detectChanges();
      expect(toggle().getAttribute('aria-expanded')).toBe('true');
      expect(toggle().getAttribute('aria-label')).toBe('Close menu');
      expect(menu().classList).toContain('open');

      toggle().click();
      fixture.detectChanges();
      expect(toggle().getAttribute('aria-expanded')).toBe('false');
    });

    it('closes on Escape and returns focus to its button', () => {
      toggle().click();
      fixture.detectChanges();

      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      fixture.detectChanges();

      expect(fixture.componentInstance.menuOpen()).toBe(false);
      expect(document.activeElement).toBe(toggle());
    });

    it('closes once a section is chosen', () => {
      const section = document.createElement('section');
      section.id = 'nav-spec-target';
      document.body.append(section);
      vi.spyOn(TestBed.inject(ScrollPort), 'to').mockImplementation(() => {});

      fixture.componentInstance.toggleMenu();
      fixture.componentInstance.go(new MouseEvent('click', { cancelable: true }), section.id);

      expect(fixture.componentInstance.menuOpen()).toBe(false);
    });
  });
});
