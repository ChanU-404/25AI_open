import dotenv from 'dotenv';
dotenv.config();

const parsed = parseInt(process.env.PORT ?? '', 10);
const safePort = Number.isFinite(parsed) ? parsed : 4000;

export const CONFIG = {
  port: safePort,
  openaiKey: process.env.OPENAI_API_KEY || '',
};
