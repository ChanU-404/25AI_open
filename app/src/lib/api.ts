const BASE = process.env.EXPO_PUBLIC_API_BASE || 'http://localhost:4000';

async function j(res: Response) {
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export const api = {
  health: () => fetch(`${BASE}/api/health`).then(j),
  ask: (question: string) =>
    fetch(`${BASE}/api/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    }).then(j),
  products: (q: { termMonths?: number; minBaseRate?: number; requireNoConditions?: boolean; bankWhitelist?: string[] }) => {
    const u = new URL(`${BASE}/api/products`);
    if (q.termMonths) u.searchParams.set('termMonths', String(q.termMonths));
    if (q.minBaseRate) u.searchParams.set('minBaseRate', String(q.minBaseRate));
    if (q.requireNoConditions) u.searchParams.set('requireNoConditions', 'true');
    if (q.bankWhitelist?.length) u.searchParams.set('bankWhitelist', q.bankWhitelist.join(','));
    return fetch(u.toString()).then(j);
  },
  recommend: (constraints: any) =>
    fetch(`${BASE}/api/recommend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ constraints }),
    }).then(j),
  calc: (payload: { productId?: string; principal: number; mode?: '단리(만기일시지급)' | '월복리'; customRatePct?: number }) =>
    fetch(`${BASE}/api/calc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then(j),

  kboToday: () => fetch(`${BASE}/api/kbo/games/today`).then(j),
  kboGameDetail: (gameId: string) => fetch(`${BASE}/api/kbo/games/${gameId}`).then(j),
  kboStandings: () => fetch(`${BASE}/api/kbo/standings`).then(j),
  kboLeaders: (category: 'avg' | 'hr' | 'era' = 'avg') => fetch(`${BASE}/api/kbo/leaders?category=${category}`).then(j),
  kboStreamUrl: (gameId: string) => `${BASE}/api/kbo/stream/${gameId}`,
};
