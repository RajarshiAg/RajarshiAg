import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { PROFILE } from '../../content/profile.generated.content';
import { AutoScroll } from '../../services/auto-scroll.service';
import { FilmClock } from '../../services/film-clock.service';
import { STORY_PAGE } from '../../services/story-page.token';

/** Screens per second of downward scroll that put the bar away. */
const HIDE_SPEED = 1;
/** The picture sits right under the menu on a phone. */
const HIDE_SPEED_PHONE = 0.12;
/** Slower than this counts as standing still. */
const STILL_SPEED = 0.1;
/** This close to the top the bar always shows. */
const TOP_PX = 40;
/** The same width as the phone mixin in _mixins.scss. */
const WIDE = '(min-width: 810px)';

/** Fixed top menu. Jumps to a chapter of the page and marks the current one. */
@Component({
  selector: 'app-journey-nav',
  imports: [RouterLink],
  templateUrl: './journey-nav.component.html',
  styleUrl: './journey-nav.component.scss',
  host: {
    '(focusin)': 'show(true)',
  },
})
export class JourneyNav {
  private readonly clock = inject(FilmClock);
  private readonly autoScroll = inject(AutoScroll);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly bar = viewChild.required<ElementRef<HTMLElement>>('bar');
  private readonly nameLink = viewChild.required<ElementRef<HTMLAnchorElement>>('nameLink');
  private readonly menu = viewChild.required<ElementRef<HTMLButtonElement>>('menu');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  protected readonly name = PROFILE.identity.name;
  protected readonly page = inject(STORY_PAGE);
  /** A plain # would lead to the site's first page, whichever page this is. */
  protected readonly anchor = `${this.page.path}#scene-`;
  protected readonly open = signal(false);
  protected readonly current = computed(() => {
    const chapter = this.clock.chapter();
    // The links are in page order, so the last one reached is the count, less one.
    return this.page.chapters.filter((link) => chapter >= link.scene).length - 1;
  });

  /** A jump is under way, so its speed is not the reader's. */
  private travelling = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => destroyRef.onDestroy(this.clock.onFrame(() => this.follow())));
    afterRenderEffect((onCleanup) => {
      const panel = this.panel()?.nativeElement;
      if (panel) onCleanup(this.holdPage(panel));
    });
  }

  protected go(event: MouseEvent, scene: number, at: number): void {
    // A modified click means a new tab or window, which the link does by itself.
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    this.open.set(false);
    this.travelling = true;
    this.show(true);
    this.clock.jumpTo(scene, at);
  }

  protected toggle(): void {
    this.open.update((open) => !open);
    this.show(true);
  }

  protected show(visible: boolean): void {
    this.bar().nativeElement.dataset['away'] = String(!visible);
  }

  /** Hides on a quick scroll down or while the page plays itself, and comes back on the way up. */
  private follow(): void {
    const { velocity, gliding } = this.clock;
    this.travelling ||= gliding;
    if (this.travelling) {
      this.travelling = gliding || Math.abs(velocity) >= STILL_SPEED;
      return;
    }
    const limit = matchMedia(WIDE).matches ? HIDE_SPEED : HIDE_SPEED_PHONE;
    if (velocity < -STILL_SPEED || scrollY < TOP_PX) this.show(true);
    else if (
      (velocity > limit || this.autoScroll.playing()) &&
      !this.open() &&
      !this.host.querySelector(':focus-visible')
    )
      this.show(false);
  }

  /** While the panel is open: focus stays inside, the page stays put, Escape closes. */
  private holdPage(panel: HTMLElement): () => void {
    const root = document.documentElement;
    const overflow = root.style.overflow;
    const button = this.menu().nativeElement;
    const wide = matchMedia(WIDE);
    const close = () => this.open.set(false);
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      if (event.key !== 'Tab') return;
      const stops = [...panel.querySelectorAll('a'), this.nameLink().nativeElement, button];
      const from = stops.indexOf(document.activeElement as HTMLAnchorElement);
      const step = event.shiftKey ? -1 : 1;
      event.preventDefault();
      stops[(from + step + stops.length) % stops.length].focus();
    };

    root.style.overflow = 'hidden';
    const first = panel.querySelector<HTMLElement>('[aria-current]') ?? panel.querySelector('a');
    first?.focus({ preventScroll: true });
    document.addEventListener('keydown', keydown);
    wide.addEventListener('change', close);

    return () => {
      root.style.overflow = overflow;
      document.removeEventListener('keydown', keydown);
      wide.removeEventListener('change', close);
      // On a wide window the button is gone, so the name takes the focus.
      (wide.matches ? this.nameLink().nativeElement : button).focus({ preventScroll: true });
    };
  }
}
