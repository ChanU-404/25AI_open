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
  termMonths?: string;
  minBaseRate?: string;
  requireNoConditions?: string;
  bankWhitelist?: string;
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

export type GameStatus = 'scheduled' | 'live' | 'final' | 'cancelled';
export type InningHalf = 'top' | 'bottom';

export interface KboGame {
  id: string;
  gameDate: string;
  status: GameStatus;
  inningHalf?: InningHalf;
  inningNumber?: number;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  stadium: string;
  topEvent?: string;
}

export interface KboStanding {
  rank: number;
  team: string;
  games: number;
  wins: number;
  losses: number;
  draws: number;
  winPct: number;
  gamesBehind: number;
  recent10: string;
}

export interface KboLeader {
  category: 'avg' | 'hr' | 'era';
  rank: number;
  player: string;
  team: string;
  value: number;
}

export interface KboGameEvent {
  sequenceNo: number;
  inningHalf: InningHalf;
  inningNumber: number;
  eventType: string;
  text: string;
}

export interface KboLineScore {
  inning: number;
  away: number;
  home: number;
}

export interface KboGameDetail {
  id: string;
  lineScore: KboLineScore[];
  events: KboGameEvent[];
}
