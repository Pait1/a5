import { Component, computed, input } from '@angular/core';
import { ChartConfiguration } from 'chart.js';
import { ChartView } from '../chart/chart';
import { Expenses } from '../../models/life';
import { CATEGORIES, CATEGORY_COLORS, CATEGORY_LABELS, money } from '../../format';

@Component({
  selector: 'app-expense-chart',
  imports: [ChartView],
  template: `
    <figure class="expense-chart mb-0">
      <figcaption class="h6">Monthly spending breakdown</figcaption>
      <div class="row g-3 align-items-center">
        <div class="col-sm-5"><app-chart [config]="config()" [height]="200" /></div>
        <div class="col-sm-7">
          <table class="table table-sm rc-table mb-0">
            <caption class="visually-hidden">Monthly spending by category</caption>
            <thead><tr><th scope="col">Category</th><th scope="col" class="text-end">Amount</th><th scope="col" class="text-end">Share</th></tr></thead>
            <tbody>
              @for (r of rows(); track r.key) {
                <tr>
                  <th scope="row"><span class="swatch" [style.background]="r.color" aria-hidden="true"></span>{{ r.label }}</th>
                  <td class="text-end">{{ money(r.amount) }}</td>
                  <td class="text-end">{{ r.share }}</td>
                </tr>
              }
            </tbody>
            <tfoot><tr><th scope="row">Total</th><td class="text-end">{{ money(total()) }}</td><td class="text-end">100%</td></tr></tfoot>
          </table>
        </div>
      </div>
    </figure>
  `,
})
export class ExpenseChart {
  readonly expenses = input.required<Expenses>();
  protected readonly money = money;

  readonly total = computed(() => CATEGORIES.reduce((s, k) => s + this.expenses()[k], 0));
  readonly rows = computed(() =>
    CATEGORIES.map((k) => ({
      key: k,
      label: CATEGORY_LABELS[k],
      color: CATEGORY_COLORS[k],
      amount: this.expenses()[k],
      share: this.total() > 0 ? ((this.expenses()[k] / this.total()) * 100).toFixed(1) + '%' : 'N/A',
    })),
  );
  readonly config = computed<ChartConfiguration>(() => ({
    type: 'doughnut',
    data: {
      labels: CATEGORIES.map((k) => CATEGORY_LABELS[k]),
      datasets: [{ data: CATEGORIES.map((k) => this.expenses()[k]), backgroundColor: CATEGORIES.map((k) => CATEGORY_COLORS[k]), borderWidth: 2, borderColor: '#fff' }],
    },
    options: { plugins: { legend: { display: false } }, cutout: '60%' } as any,
  }));
}
