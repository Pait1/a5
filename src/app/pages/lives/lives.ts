import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ChartConfiguration } from 'chart.js';
import { StorageService } from '../../services/storage.service';
import { SimulationService } from '../../services/simulation.service';
import { LifeCard } from '../../components/life-card/life-card';
import { ChartView } from '../../components/chart/chart';
import { Life } from '../../models/life';
import { CATEGORIES, CATEGORY_COLORS, CATEGORY_LABELS, money, signedMoney } from '../../format';

const MAX_COMPARE = 3;

@Component({
  selector: 'app-lives',
  imports: [RouterLink, LifeCard, ChartView],
  templateUrl: './lives.html',
})
export class LivesPage {
  private readonly storage = inject(StorageService);
  private readonly sim = inject(SimulationService);
  protected readonly money = money;
  protected readonly signedMoney = signedMoney;
  protected readonly MAX = MAX_COMPARE;

  readonly lives = signal<Life[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly compareIds = signal<number[]>([]);
  readonly pendingDelete = signal<Life | null>(null);
  readonly announce = signal('');

  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');
  private returnFocus: HTMLElement | null = null;

  readonly compared = computed(() =>
    this.compareIds()
      .map((id) => this.lives().find((l) => l.id === id))
      .filter((l): l is Life => !!l)
      .map((l) => ({ life: l, budget: this.sim.lifeBudget(l) })),
  );

  readonly conclusions = computed(() => {
    const rows = this.compared();
    if (rows.length < 2) return [];
    const cheapest = rows.reduce((a, b) => (b.budget.total < a.budget.total ? b : a));
    const richest = rows.reduce((a, b) => (b.life.savings > a.life.savings ? b : a));
    const base = rows[0];
    const out = [
      `💸 Lowest monthly spending: ${cheapest.life.name} (${money(cheapest.budget.total)}/mo).`,
      `🏦 Most savings: ${richest.life.name} (${money(richest.life.savings)}).`,
    ];
    for (const r of rows.slice(1)) {
      const d = r.budget.total - base.budget.total;
      out.push(
        d === 0
          ? `⚖️ ${r.life.name} spends the same as ${base.life.name} each month.`
          : `⚖️ ${r.life.name} spends ${money(Math.abs(d))} ${d > 0 ? 'more' : 'less'} per month than ${base.life.name}.`,
      );
    }
    return out;
  });

  readonly compareChart = computed<ChartConfiguration>(() => ({
    type: 'bar',
    data: {
      labels: this.compared().map((r) => r.life.name),
      datasets: CATEGORIES.map((k) => ({
        label: CATEGORY_LABELS[k],
        data: this.compared().map((r) => r.budget.expenses[k]),
        backgroundColor: CATEGORY_COLORS[k],
        borderRadius: 4,
      })),
    },
    options: { plugins: { legend: { position: 'bottom' } }, scales: { y: { beginAtZero: true, ticks: { callback: (v: any) => money(+v) } } } } as any,
  }));

  constructor() {
    this.refresh();
  }

  async refresh() {
    try {
      this.lives.set(await this.storage.getAll());
      const ids = new Set(this.lives().map((l) => l.id));
      this.compareIds.update((c) => c.filter((id) => ids.has(id)));
    } catch {
      this.error.set('Could not read your saved lives from this browser.');
    } finally {
      this.loading.set(false);
    }
  }

  toggleCompare(id: number, on: boolean) {
    this.compareIds.update((c) => (on ? (c.includes(id) || c.length >= MAX_COMPARE ? c : [...c, id]) : c.filter((x) => x !== id)));
  }

  askDelete(life: Life, ev: Event) {
    this.returnFocus = ev.target as HTMLElement;
    this.pendingDelete.set(life);
    this.dialog()?.nativeElement.showModal(); // focus moves in
  }

  cancelDelete() {
    this.dialog()?.nativeElement.close();
  }

  onDialogClose() {
    this.pendingDelete.set(null);
    this.returnFocus?.focus();
    this.returnFocus = null;
  }

  async confirmDelete() {
    const l = this.pendingDelete();
    if (l?.id == null) return;
    await this.storage.delete(l.id);
    this.returnFocus = null;
    this.dialog()?.nativeElement.close();
    await this.refresh();
    this.announce.set(`Deleted ${l.name}.`);
    document.getElementById('lives-h')?.focus();
  }

  choice(kind: 'housing' | 'food' | 'transport' | 'fun', v: string) {
    const list = { housing: this.sim.housing, food: this.sim.food, transport: this.sim.transport, fun: this.sim.fun }[kind] as { value: string; label: string }[];
    return list.find((c) => c.value === v)?.label ?? v;
  }
}
