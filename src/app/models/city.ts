export interface HousingCost {
  id: string; city: string; state: string; county: string; hudArea: string;
  studio: number; oneBedroom: number; twoBedroom: number;
  dataYear: string; sourceUrl: string;
}

export interface LivingCost {
  id: string; county: string; food: number; transportation: number;
  dataYear: string; sourceUrl: string;
}

// merged
export interface City extends HousingCost {
  mitCounty: string;
  food: number;
  transportation: number;
  mitYear: string;
  mitUrl: string;
  baseMonthly: number; // 1BR + food + transport
}
