import OpenAI from 'openai';
import { CONFIG } from '../config';

let client: OpenAI | null = null;
if (CONFIG.openaiKey) {
  client = new OpenAI({ apiKey: CONFIG.openaiKey });
}

export async function askLLM(system: string, user: string) {
  if (!client) {
    return '[알림] OPENAI_API_KEY가 설정되어 있지 않아 LLM 응답을 생성할 수 없습니다.\n필터 결과 목록을 참고해 주세요.';
  }
  try {
    const res = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ],
      temperature: 0.2
    });
    return res.choices[0]?.message?.content || '';
  } catch (e: any) {
    return `[LLM 호출 실패] ${e?.message ?? 'unknown error'}`;
  }
}
