import { DepositProduct } from '../types';

export interface RecommendConstraints {
  termMonths?: 12 | 24;
  minBaseRate?: number;
  requireNoConditions?: boolean;
  bankWhitelist?: string[];
}

export function filterProducts(products: DepositProduct[], c: RecommendConstraints) {
  return products.filter((p) => {
    if (c.termMonths && p.termMonths !== c.termMonths) return false;
    if (typeof c.minBaseRate === 'number' && p.baseRate < c.minBaseRate) return false;
    if (c.requireNoConditions && p.conditions && p.conditions !== '조건없음') return false;
    if (c.bankWhitelist && c.bankWhitelist.length > 0 && !c.bankWhitelist.includes(p.bank)) return false;
    return true;
  });
}
