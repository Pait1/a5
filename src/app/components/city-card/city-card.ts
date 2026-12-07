import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { City } from '../../models/city';
import { money } from '../../format';

@Component({
  selector: 'app-city-card',
  imports: [RouterLink],
  template: `
    <article class="rc-card city-card h-100" [class.selected]="selected()">
      <h3 class="h5 mb-1">{{ city().city }}, {{ city().state }}</h3>
      <p class="text-muted small mb-3">{{ city().county }}</p>
      <dl class="city-stats">
        <div><dt>1BR rent</dt><dd>{{ money(city().oneBedroom) }}</dd></div>
        <div><dt>Base monthly</dt><dd>{{ money(city().baseMonthly) }}</dd></div>
      </dl>
      <div class="d-flex gap-2 flex-wrap mt-auto">
        <button type="button" class="btn btn-outline-rc btn-sm" (click)="details.emit(city())"
                [attr.aria-pressed]="selected()" [attr.aria-label]="'Details for ' + city().city">
          Details
        </button>
        <a class="btn btn-rc btn-sm" routerLink="/sim" [queryParams]="{ city: city().id }"
           [attr.aria-label]="'Start a life in ' + city().city">Start a Life Here ▶</a>
      </div>
    </article>
  `,
})
export class CityCard {
  readonly city = input.required<City>();
  readonly selected = input(false);
  readonly details = output<City>();
  protected readonly money = money;
}
