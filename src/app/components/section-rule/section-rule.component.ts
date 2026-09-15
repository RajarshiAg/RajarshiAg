import { Component, input } from '@angular/core';
import { Reveal } from '../../directives/reveal.directive';

@Component({
  selector: 'app-section-rule',
  imports: [Reveal],
  templateUrl: './section-rule.component.html',
  styleUrl: './section-rule.component.scss',
})
export class SectionRule {
  readonly label = input.required<string>();
  readonly note = input<string>('');
}
