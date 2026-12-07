const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export const money = (n: number) => usd.format(n);
export const signedMoney = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + usd.format(Math.abs(n));
export const pct = (n: number | null) => (n === null ? 'N/A' : `${n.toFixed(1)}%`);

// fixed palette
export const CATEGORY_COLORS = {
  rent: '#14213D',
  food: '#0D9488',
  transportation: '#D97706',
  fun: '#7C3AED',
};
export const CATEGORY_LABELS = { rent: 'Rent', food: 'Food', transportation: 'Transportation', fun: 'Fun' };
export const CATEGORIES = ['rent', 'food', 'transportation', 'fun'] as const;
