import { Component, input, output } from '@angular/core';
import { signedMoney } from '../../format';

export interface ChoiceOption {
  value: string;
  label: string;
  emoji: string;
  amount: number;
  happiness: number;
}

// radio group
@Component({
  selector: 'app-choice-card',
  template: `
    <fieldset class="choice-group">
      <legend class="choice-legend">{{ legend() }}</legend>
      <div class="choice-grid">
        @for (o of options(); track o.value) {
          <label class="choice-card" [class.checked]="o.value === value()">
            <input type="radio" class="visually-hidden-radio" [name]="name()" [value]="o.value"
                   [checked]="o.value === value()" (change)="changed.emit(o.value)" />
            <span class="choice-check" aria-hidden="true">✓</span>
            <span class="choice-emoji" aria-hidden="true">{{ o.emoji }}</span>
            <span class="choice-label">{{ o.label }}</span>
            <span class="choice-amount">{{ money(o.amount) }}/mo</span>
            <span class="choice-happy" [class.pos]="o.happiness > 0" [class.neg]="o.happiness < 0">
              😊 {{ o.happiness > 0 ? '+' : '' }}{{ o.happiness }}
            </span>
          </label>
        }
      </div>
    </fieldset>
  `,
})
export class ChoiceCard {
  readonly legend = input.required<string>();
  readonly name = input.required<string>();
  readonly options = input.required<ChoiceOption[]>();
  readonly value = input.required<string>();
  readonly changed = output<string>();
  protected money = (n: number) => signedMoney(n).replace('+', '');
}
