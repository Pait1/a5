export type HousingType = 'studio' | 'oneBedroom' | 'twoBedroom';
export type FoodStyle = 'cook' | 'mixed' | 'eatOut';
export type TransportMode = 'transit' | 'usedCar' | 'newCar';
export type FunLevel = 'homebody' | 'social' | 'ballin';

export interface Expenses { rent: number; food: number; transportation: number; fun: number }

export interface MonthLog {
  month: number;
  expenses: Expenses;
  event?: { id: string; title: string; emoji: string; money: number; happiness: number };
  savingsAfter: number;
  happinessAfter: number;
}

export interface Life {
  id?: number;
  name: string;
  cityId: string;
  cityLabel: string;
  monthlyIncome: number;
  housingType: HousingType;
  foodStyle: FoodStyle;
  transportMode: TransportMode;
  funLevel: FunLevel;
  baseCosts: { rent: number; food: number; transportation: number }; // snapshot
  seed: number;
  currentMonth: number; // 0..12
  savings: number;
  happiness: number;
  history: MonthLog[];
  finalTitle?: string;
  dataYear: string;
  createdAt: number;
  updatedAt: number;
}
