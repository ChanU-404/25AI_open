import express, { Request, Response } from 'express';
import cors from 'cors';
import { CONFIG } from './config';
import {
  DepositProduct,
  TermMonths,
  KboGame,
  KboStanding,
  KboLeader,
  KboGameDetail,
} from './types';
import { filterProducts } from './utils/filter';
import { askLLM } from './llm/openai';
import { maturityAmount } from './utils/calc';
import products from './data/deposits_2025_09.json';
import kboMock from './data/kbo_2026_mock.json';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (_req: Request, res: Response) => {
  res.type('text/plain').send(
    'Server is running. Try: /api/health, /api/products, /api/kbo/games/today, /api/kbo/standings, /api/kbo/games/:id, /api/kbo/stream/:id'
  );
});

app.get('/api/health', (_req: Request, res: Response) => res.json({ ok: true }));

app.get('/api/products', (req: Request, res: Response) => {
  const term = req.query.termMonths ? (Number(req.query.termMonths) as TermMonths) : undefined;
  const minBaseRate = req.query.minBaseRate ? Number(req.query.minBaseRate) : undefined;
  const requireNoConditions = req.query.requireNoConditions === 'true';
  const bankWhitelist = req.query.bankWhitelist ? String(req.query.bankWhitelist).split(',') : undefined;

  const filtered = filterProducts(products as DepositProduct[], {
    termMonths: term,
    minBaseRate,
    requireNoConditions,
    bankWhitelist,
  });

  res.json({ count: filtered.length, items: filtered });
});

app.post('/api/ask', async (req: Request, res: Response) => {
  const { question } = req.body;
  const term = /24\s*개월|2\s*년/i.test(question) ? 24 : /12\s*개월|1\s*년/i.test(question) ? 12 : undefined;
  const rateMatch = question.match(/(\d+(?:\.\d+)?)\s*%/);
  const minBaseRate = rateMatch ? Number(rateMatch[1]) : undefined;
  const requireNoConditions = /조건\s*없/.test(question);

  const pre = filterProducts(products as DepositProduct[], {
    termMonths: term as TermMonths | undefined,
    minBaseRate,
    requireNoConditions,
  }).slice(0, 8);

  const sys =
    '역할: 너는 대한민국 시중은행 예금상품 전문 상담원이다.\n' +
    '- 반드시 한국어로 간결하고 정확하게 답하라.\n' +
    '- 아래 제공된 상품(JSON)을 우선 참고하여, 사용자의 조건에 맞는 상위 3개를 추천하라.\n' +
    '- 각 추천에는 [은행명/상품명/기간/기본금리/우대금리/조건] 요약과 "예상 세후 만기금액(원금 1,000만원 가정, 단리)"를 포함하라.\n' +
    '- 마지막에 추천 상품의 id만 배열로 정리해라. (id_list=["...","...","..."])\n' +
    '- 제공 목록 외의 허위 상품을 제안하지 마라. 금리 수치는 JSON 그대로 사용하라.';

  const prompt = `질문: ${question}\n\n참고 상품(JSON):\n${JSON.stringify(pre, null, 2)}`;
  const answer = await askLLM(sys, prompt);
  res.json({ answer, previewCount: pre.length });
});

app.post('/api/recommend', async (req: Request, res: Response) => {
  const c = req.body.constraints || {};
  const filtered = filterProducts(products as DepositProduct[], {
    termMonths: c.termMonths,
    minBaseRate: c.minBaseRate,
    requireNoConditions: c.requireNoConditions,
    bankWhitelist: c.bankWhitelist,
  }).slice(0, 10);

  const sys =
    '역할: 금융 예금 추천 엔진.\n' +
    '- 입력 상품 목록(JSON)을 분석해 상위 3개를 고르고, 아래 JSON 스키마로만 응답하라.\n' +
    '{\n  "items":[\n    {"id": "문자열", "reason": "선정 이유(한국어 간단설명)"}\n  ]\n}\n' +
    '- 다른 말은 금지.';

  const content = await askLLM(sys, `입력 상품(JSON):\n${JSON.stringify(filtered, null, 2)}`);
  res.json({ content });
});

app.post('/api/calc', (req: Request, res: Response) => {
  const { productId, principal, mode = '단리(만기일시지급)', customRatePct } = req.body;
  let months = 12;
  let annualRatePct = customRatePct ?? 2.5;

  if (productId) {
    const p = (products as DepositProduct[]).find((x) => x.id === productId);
    if (!p) return res.status(404).json({ error: 'product not found' });
    months = p.termMonths;
    annualRatePct = customRatePct ?? p.baseRate;
  }

  const out = maturityAmount({ principal, annualRatePct, months, mode });
  res.json({ input: { productId, principal, months, mode, annualRatePct }, output: out });
});

const kboGames = kboMock.games as KboGame[];
const kboGameDetails = kboMock.gameDetails as Record<string, KboGameDetail>;

app.get('/api/kbo/games/today', (_req: Request, res: Response) => {
  res.json({
    serverTime: new Date().toISOString(),
    asOf: kboMock.asOf,
    count: kboGames.length,
    items: kboGames,
  });
});

app.get('/api/kbo/games/:gameId', (req: Request, res: Response) => {
  const game = kboGames.find((g) => g.id === req.params.gameId);
  if (!game) return res.status(404).json({ error: 'game not found' });

  const detail = kboGameDetails[game.id];
  return res.json({
    serverTime: new Date().toISOString(),
    asOf: kboMock.asOf,
    game,
    detail,
  });
});

app.get('/api/kbo/standings', (_req: Request, res: Response) => {
  res.json({
    serverTime: new Date().toISOString(),
    asOf: kboMock.asOf,
    items: kboMock.standings as KboStanding[],
  });
});

app.get('/api/kbo/leaders', (req: Request, res: Response) => {
  const category = String(req.query.category || 'avg') as 'avg' | 'hr' | 'era';
  const leaders = (kboMock.leaders as Record<'avg' | 'hr' | 'era', KboLeader[]>)[category];

  if (!leaders) {
    return res.status(400).json({ error: 'invalid category', allowed: ['avg', 'hr', 'era'] });
  }

  return res.json({
    serverTime: new Date().toISOString(),
    asOf: kboMock.asOf,
    category,
    items: leaders,
  });
});

app.get('/api/kbo/stream/:gameId', (req: Request, res: Response) => {
  const gameId = req.params.gameId;
  const game = kboGames.find((g) => g.id === gameId);
  if (!game) return res.status(404).json({ error: 'game not found' });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const send = () => {
    const payload = {
      serverTime: new Date().toISOString(),
      asOf: kboMock.asOf,
      game,
      lastEvent: kboGameDetails[gameId]?.events?.[0] || null,
    };
    res.write(`event: game-update\n`);
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  send();
  const timer = setInterval(send, 5000);

  req.on('close', () => {
    clearInterval(timer);
    res.end();
  });
});

app.get('/api/debug/env', (_req: Request, res: Response) => {
  res.json({ hasKey: !!CONFIG.openaiKey, len: CONFIG.openaiKey?.length || 0 });
});

app.listen(CONFIG.port, () => {
  console.log(`server running on :${CONFIG.port}`, { hasKey: !!CONFIG.openaiKey });
});
