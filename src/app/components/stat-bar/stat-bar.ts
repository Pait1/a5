import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-stat-bar',
  template: `
    <div class="stat-bar" [class.low]="low()">
      <div class="stat-head">
        <span class="stat-label"><span aria-hidden="true">{{ emoji() }}</span> {{ label() }}</span>
        <span class="stat-value">@if (low()) {<span aria-hidden="true">⚠️ </span>}{{ display() }}</span>
      </div>
      <div class="stat-track" role="progressbar" [attr.aria-label]="label()"
           [attr.aria-valuenow]="value()" [attr.aria-valuemin]="min()" [attr.aria-valuemax]="max()"
           [attr.aria-valuetext]="display() + (low() ? ' (low)' : '')">
        <div class="stat-fill" [class]="'stat-fill ' + tone()" [style.width.%]="percent()"></div>
      </div>
    </div>
  `,
})
export class StatBar {
  readonly label = input.required<string>();
  readonly emoji = input('');
  readonly value = input.required<number>();
  readonly min = input(0);
  readonly max = input(100);
  readonly tone = input<'green' | 'teal'>('teal');
  readonly displayText = input<string | null>(null);
  readonly lowThreshold = input(30); // percent

  readonly percent = computed(() => {
    const span = this.max() - this.min();
    return span <= 0 ? 0 : Math.min(100, Math.max(0, ((this.value() - this.min()) / span) * 100));
  });
  readonly low = computed(() => this.percent() < this.lowThreshold());
  readonly display = computed(() => this.displayText() ?? String(this.value()));
}
