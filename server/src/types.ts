export interface DepositProduct {
  id: string;
  bank: string;
  name: string;
  termMonths: 12 | 24;
  baseRate: number;
  maxRate: number;
  conditions?: string;
  notes?: string;
}

export type TermMonths = 12 | 24;

export type ProductQuery = {
  termMonths?: string;       // "12" | "24"
  minBaseRate?: string;      // "2.5"
  requireNoConditions?: string; // "true" | "false"
  bankWhitelist?: string;    // "KB국민은행,신한은행"
};

export type AskBody = { question: string };

export type RecommendBody = {
  constraints?: {
    termMonths?: TermMonths;
    minBaseRate?: number;
    requireNoConditions?: boolean;
    bankWhitelist?: string[];
  };
};

export type CalcBody = {
  productId?: string;
  principal: number;
  mode?: '단리(만기일시지급)' | '월복리';
  customRatePct?: number;
};
