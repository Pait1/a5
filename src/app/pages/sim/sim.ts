import { Component, ElementRef, OnDestroy, computed, effect, inject, input, signal, untracked, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ChartConfiguration } from 'chart.js';
import { CityDataService } from '../../services/city-data.service';
import { BudgetStatus, Choice, SimulationService, TOTAL_MONTHS } from '../../services/simulation.service';
import { StorageService } from '../../services/storage.service';
import { ChoiceCard, ChoiceOption } from '../../components/choice-card/choice-card';
import { StatBar } from '../../components/stat-bar/stat-bar';
import { SummaryCard } from '../../components/summary-card/summary-card';
import { ExpenseChart } from '../../components/expense-chart/expense-chart';
import { ChartView } from '../../components/chart/chart';
import { FoodStyle, FunLevel, HousingType, Life, TransportMode } from '../../models/life';
import { money, pct, signedMoney } from '../../format';

type Phase = 'loading' | 'setup' | 'play' | 'notFound';

const STATUS: Record<BudgetStatus, { icon: string; text: string; cls: string }> = {
  over: { icon: '❌', text: 'Over Budget', cls: 'neg' },
  tight: { icon: '⚠️', text: 'Tight', cls: 'warn' },
  comfortable: { icon: '✅', text: 'Comfortable', cls: 'pos' },
};

@Component({
  selector: 'app-sim',
  imports: [RouterLink, ChoiceCard, StatBar, SummaryCard, ExpenseChart, ChartView],
  templateUrl: './sim.html',
})
export class SimPage implements OnDestroy {
  private readonly data = inject(CityDataService);
  private readonly sim = inject(SimulationService);
  private readonly storage = inject(StorageService);
  private readonly router = inject(Router);

  // query params
  readonly city = input<string>();
  readonly id = input<string>();

  protected readonly money = money;
  protected readonly pct = pct;
  protected readonly signedMoney = signedMoney;
  protected readonly TOTAL = TOTAL_MONTHS;
  protected readonly cities = this.data.cities;
  protected readonly dataError = this.data.error;

  readonly phase = signal<Phase>('loading');
  readonly life = signal<Life | null>(null);
  readonly busy = signal(false);
  readonly saveError = signal<string | null>(null);

  // setup form
  readonly name = signal('');
  readonly cityId = signal('irvine');
  readonly income = signal<number | null>(5000);
  readonly housingType = signal<HousingType>('oneBedroom');
  readonly foodStyle = signal<FoodStyle>('mixed');
  readonly transportMode = signal<TransportMode>('usedCar');
  readonly funLevel = signal<FunLevel>('social');
  readonly nameError = signal<string | null>(null);
  readonly incomeError = signal<string | null>(null);

  // a11y live
  readonly previewAnnounce = signal('');
  readonly playAnnounce = signal('');
  private debounce?: ReturnType<typeof setTimeout>;

  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');
  private readonly incomeInput = viewChild<ElementRef<HTMLInputElement>>('incomeInput');
  private readonly reportCard = viewChild<ElementRef<HTMLElement>>('report');

  readonly selectedCity = computed(() => this.data.byId(this.cityId()));
  readonly incomeValue = computed(() => Math.max(0, this.income() ?? 0));
  readonly selections = computed(() => ({
    housingType: this.housingType(),
    foodStyle: this.foodStyle(),
    transportMode: this.transportMode(),
    funLevel: this.funLevel(),
  }));

  readonly preview = computed(() => {
    const c = this.selectedCity();
    if (!c) return null;
    const ex = this.sim.expenses(this.sim.baseCosts(c, this.housingType()), this.selections());
    return this.sim.budget(ex, this.incomeValue());
  });
  readonly previewStatus = computed(() => {
    const p = this.preview();
    return p ? STATUS[this.sim.status(p)] : null;
  });
  readonly startHappiness = computed(() => this.sim.startHappiness(this.selections()));

  readonly housingOptions = computed(() => this.opts(this.sim.housing, (v) => this.selectedCity()?.[v] ?? 0));
  readonly foodOptions = computed(() => this.opts(this.sim.food, (_, f) => Math.round((this.selectedCity()?.food ?? 0) * f)));
  readonly transportOptions = computed(() =>
    this.opts(this.sim.transport, (_, f) => Math.round((this.selectedCity()?.transportation ?? 0) * f)),
  );
  readonly funOptions = computed(() => this.opts(this.sim.fun, (_, f) => f));

  // play
  readonly lifeBudget = computed(() => {
    const l = this.life();
    return l ? this.sim.lifeBudget(l) : null;
  });
  readonly lifeStatus = computed(() => {
    const b = this.lifeBudget();
    return b ? STATUS[this.sim.status(b)] : null;
  });
  readonly savingsGoal = computed(() => Math.max(1, 3 * (this.lifeBudget()?.total ?? 1)));
  readonly lastLog = computed(() => this.life()?.history.at(-1) ?? null);
  readonly historyDesc = computed(() => [...(this.life()?.history ?? [])].reverse());
  readonly finished = computed(() => (this.life()?.currentMonth ?? 0) >= TOTAL_MONTHS);
  readonly yearTotal = computed(() =>
    (this.life()?.history ?? []).reduce(
      (s, h) => s + h.expenses.rent + h.expenses.food + h.expenses.transportation + h.expenses.fun - Math.min(0, h.event?.money ?? 0),
      0,
    ),
  );
  readonly savingsChart = computed<ChartConfiguration>(() => {
    const h = this.life()?.history ?? [];
    return {
      type: 'line',
      data: {
        labels: ['Start', ...h.map((x) => `M${x.month}`)],
        datasets: [{
          label: 'Savings',
          data: [0, ...h.map((x) => x.savingsAfter)],
          borderColor: '#0D9488',
          backgroundColor: 'rgba(13,148,136,.15)',
          fill: true,
          tension: 0.25,
          pointRadius: 4,
        }],
      },
      options: { plugins: { legend: { display: false } }, scales: { y: { ticks: { callback: (v: any) => money(+v) } } } } as any,
    };
  });

  constructor() {
    // route → phase
    effect(() => {
      const id = this.id();
      const city = this.city();
      untracked(() => this.load(id, city));
    });
    // debounced announce
    effect(() => {
      const p = this.preview();
      const s = this.previewStatus();
      const h = this.startHappiness();
      clearTimeout(this.debounce);
      if (!p || !s) return;
      this.debounce = setTimeout(
        () =>
          this.previewAnnounce.set(
            `Monthly spending ${money(p.total)}, left over ${money(p.remaining)}, savings rate ${pct(p.savingsRate)}. ${s.text}. Starting happiness ${h}.`,
          ),
        500,
      );
    });
  }

  ngOnDestroy() {
    clearTimeout(this.debounce);
  }

  private async load(id: string | undefined, city: string | undefined) {
    this.saveError.set(null);
    this.playAnnounce.set('');
    if (id) {
      this.phase.set('loading');
      const n = Number(id);
      const l = Number.isInteger(n) ? await this.storage.get(n) : undefined;
      if (!l) {
        this.life.set(null);
        this.phase.set('notFound');
        return;
      }
      this.life.set(l);
      this.phase.set('play');
      return;
    }
    this.life.set(null);
    if (city) this.cityId.set(city);
    this.phase.set('setup');
  }

  private opts<T extends string>(list: Choice<T>[], amount: (v: T, f: number) => number): ChoiceOption[] {
    return list.map((c) => ({ value: c.value, label: c.label, emoji: c.emoji, amount: amount(c.value, c.factor), happiness: c.happiness }));
  }

  onIncome(raw: string) {
    this.income.set(raw === '' ? null : Number(raw));
    this.incomeError.set(null);
  }

  async start() {
    const name = this.name().trim();
    const inc = this.income();
    this.nameError.set(name ? null : 'Please give your character a name.');
    this.incomeError.set(inc === null || isNaN(inc) || inc < 0 ? 'Income must be a number of 0 or more.' : null);
    if (this.nameError()) return this.nameInput()?.nativeElement.focus();
    if (this.incomeError()) return this.incomeInput()?.nativeElement.focus();
    const c = this.selectedCity();
    if (!c || this.busy()) return;

    this.busy.set(true);
    const now = Date.now();
    const life: Life = {
      name,
      cityId: c.id,
      cityLabel: `${c.city}, ${c.state}`,
      monthlyIncome: inc!,
      ...this.selections(),
      baseCosts: this.sim.baseCosts(c, this.housingType()),
      seed: Math.floor(Math.random() * 2 ** 31),
      currentMonth: 0,
      savings: 0,
      happiness: this.startHappiness(),
      history: [],
      dataYear: c.dataYear,
      createdAt: now,
      updatedAt: now,
    };
    try {
      const id = await this.storage.create(life);
      await this.router.navigate(['/sim'], { queryParams: { id }, replaceUrl: true });
    } catch {
      this.saveError.set('Could not save your life to this browser. Is private browsing blocking storage?');
    } finally {
      this.busy.set(false);
    }
  }

  async nextMonth() {
    const l = this.life();
    if (!l || this.finished() || this.busy()) return;
    this.busy.set(true);
    const next = this.sim.advance(l, this.data.events());
    try {
      await this.storage.update(next); // autosave
      this.life.set(next);
      this.saveError.set(null);
      const log = next.history.at(-1)!;
      const ev = log.event ? `${log.event.title}, ${signedMoney(log.event.money)}.` : 'No event.';
      let msg = `Month ${log.month}: ${ev} Savings ${money(next.savings)}, happiness ${next.happiness}.`;
      if (next.finalTitle) {
        msg += ` Year complete! Your title: ${next.finalTitle.replace(/^\S+\s/, '')}.`;
        setTimeout(() => this.reportCard()?.nativeElement.focus());
      }
      this.playAnnounce.set(msg);
    } catch {
      this.saveError.set('Autosave failed. Your progress for this month was not saved.');
    } finally {
      this.busy.set(false);
    }
  }

  async rename(raw: string) {
    const l = this.life();
    const name = raw.trim();
    if (!l || !name || name === l.name) return;
    const next = { ...l, name };
    await this.storage.update(next);
    this.life.set(next);
    this.playAnnounce.set(`Renamed to ${name}.`);
  }

  playAgain() {
    const l = this.life();
    if (!l) return;
    this.name.set(l.name);
    this.income.set(l.monthlyIncome);
    this.housingType.set(l.housingType);
    this.foodStyle.set(l.foodStyle);
    this.transportMode.set(l.transportMode);
    this.funLevel.set(l.funLevel);
    this.router.navigate(['/sim'], { queryParams: { city: l.cityId } });
  }

  choiceLabel(kind: 'housing' | 'food' | 'transport' | 'fun', v: string): string {
    const list = { housing: this.sim.housing, food: this.sim.food, transport: this.sim.transport, fun: this.sim.fun }[kind] as Choice<string>[];
    return list.find((c) => c.value === v)?.label ?? v;
  }

  setHousing = (v: string) => this.housingType.set(v as HousingType);
  setFood = (v: string) => this.foodStyle.set(v as FoodStyle);
  setTransport = (v: string) => this.transportMode.set(v as TransportMode);
  setFun = (v: string) => this.funLevel.set(v as FunLevel);
}
