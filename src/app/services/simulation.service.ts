import { Injectable } from '@angular/core';
import { City } from '../models/city';
import { LifeEvent } from '../models/event';
import { Expenses, FoodStyle, FunLevel, HousingType, Life, MonthLog, TransportMode } from '../models/life';

export interface Choice<T extends string> {
  value: T;
  label: string;
  emoji: string;
  factor: number; // multiplier or flat $
  happiness: number;
}

export interface Budget {
  expenses: Expenses;
  total: number;
  remaining: number;
  rentRatio: number | null;
  savingsRate: number | null;
}

export type BudgetStatus = 'over' | 'tight' | 'comfortable';

export const TOTAL_MONTHS = 12;
export const EVENT_CHANCE = 0.6;
export const DEBT_STRESS = 10;

// game settings
export const HOUSING: Choice<HousingType>[] = [
  { value: 'studio', label: 'Studio', emoji: '🛏️', factor: 0, happiness: -5 },
  { value: 'oneBedroom', label: '1 Bedroom', emoji: '🏠', factor: 0, happiness: 0 },
  { value: 'twoBedroom', label: '2 Bedroom', emoji: '🏡', factor: 0, happiness: 5 },
];
export const FOOD: Choice<FoodStyle>[] = [
  { value: 'cook', label: 'Cook at home', emoji: '🍳', factor: 0.8, happiness: -5 },
  { value: 'mixed', label: 'Half & half', emoji: '🥡', factor: 1.0, happiness: 0 },
  { value: 'eatOut', label: 'Eat out daily', emoji: '🍣', factor: 1.5, happiness: 10 },
];
export const TRANSPORT: Choice<TransportMode>[] = [
  { value: 'transit', label: 'Public transit', emoji: '🚌', factor: 0.5, happiness: -5 },
  { value: 'usedCar', label: 'Used car', emoji: '🚙', factor: 1.0, happiness: 0 },
  { value: 'newCar', label: 'New car', emoji: '🏎️', factor: 1.6, happiness: 10 },
];
export const FUN: Choice<FunLevel>[] = [
  { value: 'homebody', label: 'Homebody', emoji: '🛋️', factor: 100, happiness: -10 },
  { value: 'social', label: 'Social', emoji: '🎳', factor: 300, happiness: 5 },
  { value: 'ballin', label: 'Treat yourself', emoji: '🥂', factor: 700, happiness: 15 },
];

export const TITLES = {
  home: '🏠 Moving Back Home',
  dream: '🌟 Living the Dream',
  surviving: '😩 Surviving, Not Thriving',
  gettingBy: '🙂 Getting By',
};

export function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (n: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n));

const pick = <T extends string>(list: Choice<T>[], v: T) => list.find((c) => c.value === v)!;

export interface Selections {
  housingType: HousingType;
  foodStyle: FoodStyle;
  transportMode: TransportMode;
  funLevel: FunLevel;
}

@Injectable({ providedIn: 'root' })
export class SimulationService {
  readonly housing = HOUSING;
  readonly food = FOOD;
  readonly transport = TRANSPORT;
  readonly fun = FUN;

  baseCosts(city: City, housingType: HousingType) {
    return { rent: city[housingType], food: city.food, transportation: city.transportation };
  }

  expenses(base: { rent: number; food: number; transportation: number }, s: Selections): Expenses {
    return {
      rent: base.rent,
      food: Math.round(base.food * pick(FOOD, s.foodStyle).factor),
      transportation: Math.round(base.transportation * pick(TRANSPORT, s.transportMode).factor),
      fun: pick(FUN, s.funLevel).factor,
    };
  }

  budget(expenses: Expenses, income: number): Budget {
    const total = expenses.rent + expenses.food + expenses.transportation + expenses.fun;
    const remaining = income - total;
    return {
      expenses,
      total,
      remaining,
      rentRatio: income > 0 ? (expenses.rent / income) * 100 : null,
      savingsRate: income > 0 ? (remaining / income) * 100 : null,
    };
  }

  status(b: Budget): BudgetStatus {
    if (b.remaining < 0) return 'over';
    if (b.savingsRate === null || b.savingsRate < 10) return 'tight';
    return 'comfortable';
  }

  startHappiness(s: Selections): number {
    return clamp(
      50 +
        pick(HOUSING, s.housingType).happiness +
        pick(FOOD, s.foodStyle).happiness +
        pick(TRANSPORT, s.transportMode).happiness +
        pick(FUN, s.funLevel).happiness,
    );
  }

  lifeBudget(life: Life): Budget {
    return this.budget(this.expenses(life.baseCosts, life), life.monthlyIncome);
  }

  eligible(events: LifeEvent[], mode: TransportMode): LifeEvent[] {
    const hasCar = mode !== 'transit';
    return events.filter((e) => !e.requires || (e.requires === 'car' ? hasCar : !hasCar));
  }

  // deterministic: seed + month
  rollEvent(events: LifeEvent[], life: Life, month: number): LifeEvent | undefined {
    const rng = mulberry32(life.seed + month);
    if (rng() >= EVENT_CHANCE) return undefined;
    const pool = this.eligible(events, life.transportMode);
    return pool.length ? pool[Math.floor(rng() * pool.length)] : undefined;
  }

  // pure: returns new Life
  advance(life: Life, events: LifeEvent[]): Life {
    if (life.currentMonth >= TOTAL_MONTHS) return life;
    const month = life.currentMonth + 1;
    const b = this.lifeBudget(life);
    const ev = this.rollEvent(events, life, month);
    const savings = life.savings + b.remaining + (ev?.money ?? 0);
    let happiness = life.happiness + (ev?.happiness ?? 0);
    if (savings < 0) happiness -= DEBT_STRESS;
    happiness = clamp(happiness);

    const log: MonthLog = {
      month,
      expenses: { ...b.expenses },
      event: ev && { id: ev.id, title: ev.title, emoji: ev.emoji, money: ev.money, happiness: ev.happiness },
      savingsAfter: savings,
      happinessAfter: happiness,
    };
    const next: Life = {
      ...life,
      currentMonth: month,
      savings,
      happiness,
      history: [...life.history, log],
      updatedAt: Date.now(),
    };
    if (month === TOTAL_MONTHS) next.finalTitle = this.title(savings, happiness, b.total);
    return next;
  }

  title(savings: number, happiness: number, monthlyTotal: number): string {
    if (savings < 0) return TITLES.home;
    if (savings >= 3 * monthlyTotal && happiness >= 60) return TITLES.dream;
    if (happiness < 40) return TITLES.surviving;
    return TITLES.gettingBy;
  }

  label<T extends string>(list: Choice<T>[], v: T): string {
    return pick(list, v).label;
  }
}
