import { TestBed } from '@angular/core/testing';
import { SimulationService, TITLES, mulberry32 } from './simulation.service';
import { Life } from '../models/life';
import { LifeEvent } from '../models/event';

const EVENTS: LifeEvent[] = [
  { id: 'car', title: 'car', emoji: '', money: -600, happiness: -8, requires: 'car' },
  { id: 'bus', title: 'bus', emoji: '', money: 0, happiness: -5, requires: 'transit' },
  { id: 'bonus', title: 'bonus', emoji: '', money: 800, happiness: 10 },
];

const base = (over: Partial<Life> = {}): Life => ({
  name: 'T', cityId: 'x', cityLabel: 'X', monthlyIncome: 5000,
  housingType: 'oneBedroom', foodStyle: 'mixed', transportMode: 'usedCar', funLevel: 'social',
  baseCosts: { rent: 2000, food: 400, transportation: 600 },
  seed: 42, currentMonth: 0, savings: 0, happiness: 50, history: [], dataYear: 'FY2027', createdAt: 0, updatedAt: 0,
  ...over,
});

describe('SimulationService', () => {
  let s: SimulationService;
  beforeEach(() => (s = TestBed.inject(SimulationService)));

  it('expenses: multipliers', () => {
    const e = s.expenses({ rent: 2000, food: 400, transportation: 600 }, { housingType: 'studio', foodStyle: 'eatOut', transportMode: 'transit', funLevel: 'ballin' });
    expect(e).toEqual({ rent: 2000, food: 600, transportation: 300, fun: 700 });
  });

  it('budget: income 0 → null pct', () => {
    const b = s.budget({ rent: 1, food: 1, transportation: 1, fun: 1 }, 0);
    expect(b.rentRatio).toBeNull();
    expect(b.savingsRate).toBeNull();
    expect(s.status(b)).toBe('over');
  });

  it('status thresholds', () => {
    const ex = { rent: 4000, food: 300, transportation: 200, fun: 0 };
    expect(s.status(s.budget(ex, 5000))).toBe('comfortable'); // 10%
    expect(s.status(s.budget(ex, 4800))).toBe('tight');
    expect(s.status(s.budget(ex, 4000))).toBe('over');
  });

  it('start happiness clamp', () => {
    expect(s.startHappiness({ housingType: 'twoBedroom', foodStyle: 'eatOut', transportMode: 'newCar', funLevel: 'ballin' })).toBe(90);
    expect(s.startHappiness({ housingType: 'studio', foodStyle: 'cook', transportMode: 'transit', funLevel: 'homebody' })).toBe(25);
  });

  it('eligible: requires filter', () => {
    expect(s.eligible(EVENTS, 'transit').map((e) => e.id)).toEqual(['bus', 'bonus']);
    expect(s.eligible(EVENTS, 'newCar').map((e) => e.id)).toEqual(['car', 'bonus']);
  });

  it('deterministic 12 months + title', () => {
    let a = base(), b = base();
    for (let i = 0; i < 12; i++) { a = s.advance(a, EVENTS); b = s.advance(b, EVENTS); }
    expect(a).toEqual({ ...b, updatedAt: a.updatedAt, history: a.history });
    expect(a.history.map((h) => h.event?.id)).toEqual(b.history.map((h) => h.event?.id));
    expect(a.currentMonth).toBe(12);
    expect(a.finalTitle).toBeTruthy();
    expect(s.advance(a, EVENTS)).toBe(a); // stop at 12
  });

  it('savings math + debt stress', () => {
    const l = s.advance(base({ monthlyIncome: 0, seed: 1 }), []);
    expect(l.savings).toBe(-3300);
    expect(l.happiness).toBe(40);
  });

  it('pure: no mutation', () => {
    const l = base();
    s.advance(l, EVENTS);
    expect(l.currentMonth).toBe(0);
    expect(l.history.length).toBe(0);
  });

  it('titles', () => {
    expect(s.title(-1, 99, 1000)).toBe(TITLES.home);
    expect(s.title(3000, 60, 1000)).toBe(TITLES.dream);
    expect(s.title(3000, 39, 1000)).toBe(TITLES.surviving);
    expect(s.title(100, 50, 1000)).toBe(TITLES.gettingBy);
  });

  it('mulberry32 repeatable', () => {
    expect(mulberry32(7)()).toBe(mulberry32(7)());
  });
});
