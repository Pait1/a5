import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import { City, HousingCost, LivingCost } from '../models/city';
import { LifeEvent } from '../models/event';

@Injectable({ providedIn: 'root' })
export class CityDataService {
  private http = inject(HttpClient);

  readonly cities = signal<City[]>([]);
  readonly events = signal<LifeEvent[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  constructor() {
    forkJoin({
      housing: this.http.get<HousingCost[]>('data/housing-costs.json'),
      living: this.http.get<LivingCost[]>('data/living-costs.json'),
      events: this.http.get<LifeEvent[]>('data/events.json'),
    }).subscribe({
      next: ({ housing, living, events }) => {
        const byId = new Map(living.map((l) => [l.id, l]));
        const merged: City[] = [];
        for (const h of housing) {
          const l = byId.get(h.id);
          if (!l) continue; // skip unmatched
          merged.push({
            ...h,
            mitCounty: l.county,
            food: l.food,
            transportation: l.transportation,
            mitYear: l.dataYear,
            mitUrl: l.sourceUrl,
            baseMonthly: h.oneBedroom + l.food + l.transportation,
          });
        }
        this.cities.set(merged);
        this.events.set(events);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load city data. Please refresh the page to try again.');
        this.loading.set(false);
      },
    });
  }

  byId(id: string | null | undefined): City | undefined {
    return this.cities().find((c) => c.id === id);
  }
}
