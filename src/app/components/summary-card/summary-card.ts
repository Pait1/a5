import { Component, input } from '@angular/core';

@Component({
  selector: 'app-summary-card',
  template: `
    <div class="summary-card" [class]="'summary-card ' + tone()">
      <div class="summary-label">{{ label() }}</div>
      <div class="summary-value">{{ value() }}</div>
    </div>
  `,
})
export class SummaryCard {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly tone = input<'neutral' | 'pos' | 'neg' | 'warn'>('neutral');
}
