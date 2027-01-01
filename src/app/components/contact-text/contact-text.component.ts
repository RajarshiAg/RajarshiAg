import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  DOCUMENT,
  DestroyRef,
  afterNextRender,
  inject,
  input,
  signal,
} from '@angular/core';

import { CONTACT_LINE, CONTACT_LINKS, EMAIL_LINK } from '../../content/contact.content';
import type { ContactScene } from '../../interfaces/scene-content.interface';
import { GrainIcon } from '../grain-icon/grain-icon.component';

/** How long the copy button says that it worked. */
const COPIED_MS = 2400;

/** The closing call to get in touch. It needs nothing around it, so any page can show it. */
@Component({
  selector: 'app-contact-text',
  imports: [GrainIcon, NgTemplateOutlet],
  templateUrl: './contact-text.component.html',
  styleUrl: './contact-text.component.scss',
})
export class ContactText {
  readonly scene = input.required<ContactScene>();

  protected readonly line = CONTACT_LINE;
  protected readonly email = EMAIL_LINK;
  protected readonly links = CONTACT_LINKS;
  protected readonly canCopy = signal(false);
  protected readonly copied = signal(false);

  private readonly clipboard = inject(DOCUMENT).defaultView?.navigator.clipboard;
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    afterNextRender(() => this.canCopy.set(!!this.clipboard));
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  /** Not every visitor has a mail program for the email button to open. */
  protected async copyEmail(): Promise<void> {
    try {
      await this.clipboard?.writeText(this.email.detail);
    } catch {
      // Refused by the browser. The address is on the button to be read.
      return;
    }
    this.copied.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), COPIED_MS);
  }
}
