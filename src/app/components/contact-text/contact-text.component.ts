import { Component, input } from '@angular/core';

import { Motion } from '../../directives/motion.directive';
import type { ContactLink } from '../../interfaces/contact-link.interface';
import type { ContactScene } from '../../interfaces/scene-content.interface';

@Component({
  selector: 'app-contact-text',
  imports: [Motion],
  templateUrl: './contact-text.component.html',
  styleUrl: './contact-text.component.scss',
})
export class ContactText {
  readonly scene = input.required<ContactScene>();
  readonly links = input.required<readonly ContactLink[]>();
}
