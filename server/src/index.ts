import express, { Request, Response } from 'express';
import cors from 'cors';
import { CONFIG } from './config';
import { DepositProduct, ProductQuery, TermMonths, AskBody, RecommendBody, CalcBody } from './types';
import { filterProducts } from './utils/filter';
import { askLLM } from './llm/openai';
import { maturityAmount } from './utils/calc';
import products from './data/deposits_2025_09.json';

const app = express();
app.use(cors());
app.use(express.json());

// 루트 안내
app.get('/', (_req, res) => {
  res.type('text/plain').send(
    'Deposit LLM server.\nTry: /api/health, /api/products?termMonths=12&minBaseRate=2.5&requireNoConditions=true'
  );
});

// Health
app.get('/api/health', (_req, res) => res.json({ ok: true }));

// 상품 목록/필터
app.get('/api/products', (req: Request<{}, {}, {}, ProductQuery>, res: Response) => {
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

// 자유질의 + LLM 상위 3개 제안
app.post('/api/ask', async (req: Request<{}, {}, AskBody>, res: Response) => {
  const { question } = req.body;

  // 질문에서 기간/최저금리 힌트 추출 (간단 정규식)
  const term =
    /24\s*개월|2\s*년/i.test(question) ? 24 :
    /12\s*개월|1\s*년/i.test(question) ? 12 :
    undefined;

  const rateMatch = question.match(/(\d+(?:\.\d+)?)\s*%/);
  const minBaseRate = rateMatch ? Number(rateMatch[1]) : undefined;
  const requireNoConditions = /조건\s*없/ .test(question);

  const pre = filterProducts(products as DepositProduct[], {
    termMonths: term as TermMonths | undefined,
    minBaseRate,
    requireNoConditions,
  }).slice(0, 8);

  const sys =
`역할: 너는 대한민국 시중은행 예금상품 전문 상담원이다.
- 반드시 한국어로 간결하고 정확하게 답하라.
- 아래 제공된 상품(JSON)을 우선 참고하여, 사용자의 조건에 맞는 상위 3개를 추천하라.
- 각 추천에는 [은행명/상품명/기간/기본금리/우대금리/조건] 요약과 "예상 세후 만기금액(원금 1,000만원 가정, 단리)"를 포함하라.
- 마지막에 추천 상품의 id만 배열로 정리해라. (id_list=["...","...","..."])
- 제공 목록 외의 허위 상품을 제안하지 마라. 금리 수치는 JSON 그대로 사용하라.`;

  const jsonList = JSON.stringify(pre, null, 2);
  const prompt = `질문: ${question}\n\n참고 상품(JSON):\n${jsonList}`;

  const answer = await askLLM(sys, prompt);
  res.json({ answer, previewCount: pre.length });
});

// LLM에게 JSON 추천만 요청 (고정 포맷)
app.post('/api/recommend', async (req: Request<{}, {}, RecommendBody>, res: Response) => {
  const c = req.body.constraints || {};
  const filtered = filterProducts(products as DepositProduct[], {
    termMonths: c.termMonths,
    minBaseRate: c.minBaseRate,
    requireNoConditions: c.requireNoConditions,
    bankWhitelist: c.bankWhitelist,
  }).slice(0, 10);

  const sys =
`역할: 금융 예금 추천 엔진.
- 입력 상품 목록(JSON)을 분석해 상위 3개를 고르고, 아래 JSON 스키마로만 응답하라.
{
  "items":[
    {"id": "문자열", "reason": "선정 이유(한국어 간단설명)"}
  ]
}
- 다른 말은 금지.`;

  const prompt = `입력 상품(JSON):\n${JSON.stringify(filtered, null, 2)}`;

  const content = await askLLM(sys, prompt);
  res.json({ content });
});

// 만기 금액 계산
app.post('/api/calc', (req: Request<{}, {}, CalcBody>, res: Response) => {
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

// (선택) 키 로딩 디버그
app.get('/api/debug/env', (_req, res) => {
  res.json({ hasKey: !!CONFIG.openaiKey, len: CONFIG.openaiKey?.length || 0 });
});

app.listen(CONFIG.port, () => {
  console.log(`server running on :${CONFIG.port}`, { hasKey: !!CONFIG.openaiKey });
});
