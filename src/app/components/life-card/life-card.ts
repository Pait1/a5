import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Life } from '../../models/life';
import { StatBar } from '../stat-bar/stat-bar';
import { money } from '../../format';

@Component({
  selector: 'app-life-card',
  imports: [RouterLink, StatBar],
  template: `
    <article class="rc-card life-card h-100" [class.selected]="compared()">
      <div class="d-flex justify-content-between align-items-start gap-2">
        <div>
          <h3 class="h5 mb-0">{{ life().name }}</h3>
          <p class="text-muted small mb-0">{{ life().cityLabel }}</p>
        </div>
        <span class="badge-progress">{{ life().currentMonth }}/12</span>
      </div>
      @if (life().finalTitle) {
        <p class="final-title mt-2 mb-0">{{ life().finalTitle }}</p>
      }
      <dl class="city-stats my-2">
        <div><dt>Savings</dt><dd [class.text-neg]="life().savings < 0">{{ money(life().savings) }}</dd></div>
      </dl>
      <app-stat-bar label="Happiness" emoji="😊" [value]="life().happiness" />
      <div class="d-flex flex-wrap gap-2 align-items-center mt-3">
        <a class="btn btn-rc btn-sm" routerLink="/sim" [queryParams]="{ id: life().id }"
           [attr.aria-label]="(life().currentMonth >= 12 ? 'View ' : 'Continue ') + life().name">
          {{ life().currentMonth >= 12 ? 'View' : 'Continue' }} ▶
        </a>
        <button type="button" class="btn btn-outline-danger-rc btn-sm" (click)="remove.emit($event)"
                [attr.aria-label]="'Delete ' + life().name">Delete</button>
        <label class="compare-check ms-auto">
          <input type="checkbox" [checked]="compared()" [disabled]="compareDisabled() && !compared()"
                 (change)="compare.emit($any($event.target).checked)" />
          Compare
        </label>
      </div>
    </article>
  `,
})
export class LifeCard {
  readonly life = input.required<Life>();
  readonly compared = input(false);
  readonly compareDisabled = input(false);
  readonly remove = output<Event>();
  readonly compare = output<boolean>();
  protected readonly money = money;
}
