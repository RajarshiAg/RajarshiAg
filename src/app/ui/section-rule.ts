import { Component, input } from '@angular/core';
import { Reveal } from '../motion/reveal';

@Component({
  selector: 'app-section-rule',
  imports: [Reveal],
  templateUrl: './section-rule.html',
  styleUrl: './section-rule.scss',
})
export class SectionRule {
  readonly label = input.required<string>();
  readonly note = input<string>('');
}
