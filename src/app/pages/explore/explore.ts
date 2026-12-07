import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ChartConfiguration } from 'chart.js';
import { CityDataService } from '../../services/city-data.service';
import { CityCard } from '../../components/city-card/city-card';
import { ChartView } from '../../components/chart/chart';
import { City } from '../../models/city';
import { money } from '../../format';

type SortKey = 'az' | 'rentAsc' | 'rentDesc' | 'baseAsc' | 'baseDesc';

@Component({
  selector: 'app-explore',
  imports: [CityCard, ChartView, RouterLink],
  template: `
    <header class="page-head">
      <h1>Pick a city</h1>
      <p class="lead-sm">Real rent (HUD FY2027) plus food &amp; transportation (MIT Living Wage) for 8 cities.</p>
    </header>

    @if (data.error()) {
      <div class="alert-rc neg" role="alert">❌ {{ data.error() }}</div>
    } @else if (data.loading()) {
      <p role="status">Loading city data…</p>
    } @else {
      <div class="rc-card toolbar mb-4">
        <div class="row g-3 align-items-end">
          <div class="col-md-7">
            <label for="search" class="form-label">Search city or state</label>
            <input id="search" type="search" class="form-control" placeholder="e.g. Austin or TX"
                   [value]="query()" (input)="query.set($any($event.target).value)" />
          </div>
          <div class="col-md-5">
            <label for="sort" class="form-label">Sort by</label>
            <select id="sort" class="form-select" [value]="sort()" (change)="sort.set($any($event.target).value)">
              <option value="az">City A–Z</option>
              <option value="rentAsc">1BR rent: low → high</option>
              <option value="rentDesc">1BR rent: high → low</option>
              <option value="baseAsc">Base monthly cost: low → high</option>
              <option value="baseDesc">Base monthly cost: high → low</option>
            </select>
          </div>
        </div>
        <p class="small text-muted mt-2 mb-0" aria-live="polite">{{ results().length }} of {{ data.cities().length }} cities shown</p>
      </div>

      @if (selected(); as c) {
        <section #detail class="rc-card detail mb-4" tabindex="-1" [attr.aria-labelledby]="'d-' + c.id">
          <div class="d-flex justify-content-between align-items-start gap-2 flex-wrap">
            <div>
              <h2 class="h4 mb-0" [id]="'d-' + c.id">{{ c.city }}, {{ c.state }}</h2>
              <p class="text-muted small mb-0">{{ c.hudArea }}</p>
            </div>
            <div class="d-flex gap-2">
              <a class="btn btn-rc" routerLink="/sim" [queryParams]="{ city: c.id }">Start a Life Here ▶</a>
              <button type="button" class="btn btn-outline-rc" (click)="close()" aria-label="Close details">✕</button>
            </div>
          </div>
          <div class="row g-4 mt-1">
            <div class="col-lg-6">
              <app-chart [config]="rentChart()" [height]="180" />
            </div>
            <div class="col-lg-6">
              <table class="table table-sm rc-table">
                <caption>Monthly costs in {{ c.city }}</caption>
                <tbody>
                  <tr><th scope="row">Studio rent</th><td class="text-end">{{ money(c.studio) }}</td></tr>
                  <tr><th scope="row">1 Bedroom rent</th><td class="text-end">{{ money(c.oneBedroom) }}</td></tr>
                  <tr><th scope="row">2 Bedroom rent</th><td class="text-end">{{ money(c.twoBedroom) }}</td></tr>
                  <tr><th scope="row">Food (1 adult)</th><td class="text-end">{{ money(c.food) }}</td></tr>
                  <tr><th scope="row">Transportation (1 adult)</th><td class="text-end">{{ money(c.transportation) }}</td></tr>
                </tbody>
              </table>
              <p class="small text-muted mb-0">
                Rent: <a [href]="c.sourceUrl" target="_blank" rel="noopener">HUD Fair Market Rents {{ c.dataYear }}</a> (gross rent, incl. basic utilities).
                Food &amp; transport: <a [href]="c.mitUrl" target="_blank" rel="noopener">MIT Living Wage — {{ c.mitCounty }}</a> ({{ c.mitYear }}).
              </p>
            </div>
          </div>
        </section>
      }

      @if (results().length === 0) {
        <div class="rc-card empty text-center" role="status">
          <p class="mb-2">😕 No cities match “{{ query() }}”.</p>
          <button type="button" class="btn btn-outline-rc btn-sm" (click)="query.set('')">Clear search</button>
        </div>
      } @else {
        <ul class="row g-3 list-unstyled" aria-label="Cities">
          @for (c of results(); track c.id) {
            <li class="col-12 col-md-6 col-xl-3">
              <app-city-card [city]="c" [selected]="selected()?.id === c.id" (details)="open($event)" />
            </li>
          }
        </ul>
      }
    }
  `,
})
export class ExplorePage {
  protected readonly data = inject(CityDataService);
  protected readonly money = money;
  readonly query = signal('');
  readonly sort = signal<SortKey>('az');
  readonly selected = signal<City | null>(null);
  private readonly detail = viewChild<ElementRef<HTMLElement>>('detail');

  readonly results = computed(() => {
    const q = this.query().trim().toLowerCase();
    const list = this.data.cities().filter(
      (c) => !q || c.city.toLowerCase().includes(q) || c.state.toLowerCase().includes(q) || c.county.toLowerCase().includes(q),
    );
    const cmp: Record<SortKey, (a: City, b: City) => number> = {
      az: (a, b) => a.city.localeCompare(b.city),
      rentAsc: (a, b) => a.oneBedroom - b.oneBedroom,
      rentDesc: (a, b) => b.oneBedroom - a.oneBedroom,
      baseAsc: (a, b) => a.baseMonthly - b.baseMonthly,
      baseDesc: (a, b) => b.baseMonthly - a.baseMonthly,
    };
    return [...list].sort(cmp[this.sort()]);
  });

  readonly rentChart = computed<ChartConfiguration>(() => {
    const c = this.selected();
    return {
      type: 'bar',
      data: {
        labels: ['Studio', '1BR', '2BR'],
        datasets: [{ label: 'Monthly rent', data: c ? [c.studio, c.oneBedroom, c.twoBedroom] : [], backgroundColor: '#14213D', borderRadius: 6 }],
      },
      options: { indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true } } } as any,
    };
  });

  open(c: City) {
    this.selected.set(c);
    setTimeout(() => this.detail()?.nativeElement.focus());
  }

  close() {
    this.selected.set(null);
  }
}
