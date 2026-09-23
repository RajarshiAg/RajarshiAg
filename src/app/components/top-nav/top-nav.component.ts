import {
  DOCUMENT,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
} from '@angular/core';
import { ThemeService } from '../../services/theme.service';
import { ScrollPort } from '../../services/scroll-port.service';
import { HERO_TARGET, NAV_LINKS } from '../../content/nav.content';
import { PROFILE } from '../../content/profile.generated.content';

/**
 * Fixed top bar, styled as the footer HUD's twin: the name (back to the hero),
 * the section links, and the theme toggle.
 *
 * It carries no current-section indicator — that lives in the footer only
 * (DIRECTION.md, correction 1).
 */
@Component({
  selector: 'app-top-nav',
  templateUrl: './top-nav.component.html',
  styleUrl: './top-nav.component.scss',
})
export class TopNav {
  private readonly doc = inject(DOCUMENT);
  private readonly scroll = inject(ScrollPort);
  private readonly theme = inject(ThemeService);

  readonly name = PROFILE.identity.name;
  readonly heroTarget = HERO_TARGET;
  readonly links = NAV_LINKS;

  readonly themeLabel = this.theme.label;
  readonly themeMode = this.theme.mode;

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => this.publishHeight(host, destroyRef));
  }

  /**
   * `--nav-h` in variables.scss is the first-paint estimate; once rendered, the
   * bar's measured height replaces it, so sticky headings and anchor jumps clear
   * it exactly however the links wrapped.
   */
  private publishHeight(host: HTMLElement, destroyRef: DestroyRef): void {
    if (typeof ResizeObserver === 'undefined') return;
    const root = this.doc.documentElement;
    const observer = new ResizeObserver(() =>
      root.style.setProperty('--nav-h', `${host.offsetHeight}px`),
    );
    observer.observe(host);
    destroyRef.onDestroy(() => {
      observer.disconnect();
      root.style.removeProperty('--nav-h');
    });
  }

  /**
   * Jump through `ScrollPort` rather than the browser's native anchor jump, which
   * Lenis would fight. Focus follows the reader to the section so the next Tab
   * continues from there; `href` stays real for middle-click and no-JS.
   */
  go(event: MouseEvent, target: string): void {
    const section = this.doc.getElementById(target);
    if (section === null) return;

    event.preventDefault();
    this.scroll.to(section);
    section.focus({ preventScroll: true });
  }

  cycleTheme(): void {
    this.theme.next();
  }
}
