import express from 'express';
import type { Express } from 'express';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const MODEL_NAME = 'gemini-4-hydrogen';
const MAX_TEXT_LENGTH = 2000;
const DEFAULT_TIMEOUT_MS = 25000;

export interface ServerOptions {
  aiClient?: {
    interactions: {
      create: (params: any) => Promise<{ output_text?: string }>;
    };
  } | null;
  hasApiKey?: boolean;
  timeoutMs?: number;
  rateLimitMax?: number;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      const err: any = new Error('សំណើអស់ពេលរង់ចាំ។ សូមព្យាយាមម្តងទៀត។ (Request timed out.)');
      err.status = 504;
      err.code = 'TIMEOUT';
      reject(err);
    }, ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

export function createApp(options?: ServerOptions): Express {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const hasConfiguredKey = options?.hasApiKey ?? Boolean(process.env.GEMINI_API_KEY);
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const rateLimitMax = options?.rateLimitMax ?? 30;

  let ai: ServerOptions['aiClient'] = options?.aiClient ?? null;
  if (options?.aiClient === undefined && process.env.GEMINI_API_KEY) {
    try {
      ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      }) as unknown as ServerOptions['aiClient'];
    } catch (e) {
      console.error('Failed to initialize GoogleGenAI:', e);
    }
  }

  // Per-app instance rate limiting map
  const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
  function checkRateLimit(ip: string): boolean {
    const now = Date.now();
    const record = rateLimitMap.get(ip);
    if (!record || now > record.resetTime) {
      rateLimitMap.set(ip, { count: 1, resetTime: now + 60000 });
      return true;
    }
    if (record.count >= rateLimitMax) {
      return false;
    }
    record.count++;
    return true;
  }

  // Health check (never exposes API keys)
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(ai && hasConfiguredKey),
      model: MODEL_NAME,
    });
  });

  // API: AI Teacher Chat
  app.post('/api/chat', async (req, res) => {
    const clientIp = req.ip || '127.0.0.1';
    if (!checkRateLimit(clientIp)) {
      return res.status(429).json({
        error: 'សំណើច្រើនពេក។ សូមព្យាយាមម្តងទៀតក្នុងរយៈពេល ១ នាទី។ (Rate limit exceeded.)',
        code: 'RATE_LIMITED',
      });
    }

    const { message, history, learnerLevel } = req.body ?? {};
    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        error: 'សូមបញ្ចូលសំណួរ ឬសារជាមុនសិន។ (Message is required.)',
        code: 'INVALID_INPUT',
      });
    }
    if (message.trim().length > MAX_TEXT_LENGTH) {
      return res.status(400).json({
        error: `សារវែងពេក (អតិបរមា ${MAX_TEXT_LENGTH} តួអក្សរ)។`,
        code: 'INPUT_TOO_LONG',
      });
    }

    if (!ai || !hasConfiguredKey) {
      return res.status(503).json({
        error: 'មិនទាន់បានកំណត់ GEMINI_API_KEY ទេ។ សូមកំណត់ GEMINI_API_KEY នៅក្នុង Settings > Secrets ដើម្បីប្រើគ្រូ AI។',
        code: 'MISSING_API_KEY',
      });
    }

    try {
      const safeLevel = ['Beginner', 'Elementary', 'Intermediate', 'Upper Intermediate', 'Advanced'].includes(learnerLevel)
        ? learnerLevel
        : 'Beginner';

      const systemInstruction = `You are a friendly, expert English-Khmer bilingual AI English teacher named "គ្រូ AI (Kru AI)" in an educational mobile app called English Khmer AI.
The learner's English level is: ${safeLevel}.
Your task:
1. Explain English grammar, vocabulary, idioms, and sentence structures clearly in Khmer.
2. Provide accurate English examples with Khmer translations and phonetic pronunciation guides.
3. Correct grammar mistakes politely and constructively.
4. Keep explanations encouraging, concise, and structured for mobile screen reading.
5. Always answer in a polite bilingual format (Khmer explanations + English examples).`;

      const inputSteps: Array<
        | { type: 'user_input'; content: Array<{ type: 'text'; text: string }> }
        | { type: 'model_output'; content: Array<{ type: 'text'; text: string }> }
      > = [];

      if (history && Array.isArray(history)) {
        for (const h of history.slice(-12)) {
          if (!h || typeof h.text !== 'string' || !h.text.trim()) continue;
          inputSteps.push({
            type: h.role === 'user' ? 'user_input' : 'model_output',
            content: [{ type: 'text', text: h.text.slice(0, MAX_TEXT_LENGTH) }],
          });
        }
      }
      inputSteps.push({
        type: 'user_input',
        content: [{ type: 'text', text: message.trim() }],
      });

      const interaction = await withTimeout(
        ai.interactions.create({
          model: MODEL_NAME,
          input: inputSteps,
          system_instruction: systemInstruction,
          generation_config: { thinking_level: 'low' },
          store: false,
        }),
        timeoutMs
      );

      const replyText = interaction.output_text?.trim();
      if (!replyText) {
        return res.status(502).json({
          error: 'គ្រូ AI មិនអាចបង្កើតចម្លើយបានទេ។ សូមព្យាយាមម្តងទៀត។',
          code: 'EMPTY_RESPONSE',
        });
      }

      return res.json({ reply: replyText });
    } catch (error: any) {
      const status = typeof error?.status === 'number' ? error.status : 500;
      return res.status(status).json({
        error: error?.message || 'Failed to generate AI response.',
        code: error?.code || 'AI_ERROR',
      });
    }
  });

  // API: Translation (English <-> Khmer)
  app.post('/api/translate', async (req, res) => {
    const clientIp = req.ip || '127.0.0.1';
    if (!checkRateLimit(clientIp)) {
      return res.status(429).json({
        error: 'សំណើច្រើនពេក។ សូមព្យាយាមម្តងទៀតក្នុងរយៈពេល ១ នាទី។ (Rate limit exceeded.)',
        code: 'RATE_LIMITED',
      });
    }

    const { text, sourceLang, targetLang } = req.body ?? {};
    if (typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({
        error: 'សូមបញ្ចូលអត្ថបទដើម្បីបកប្រែ។ (Text is required for translation.)',
        code: 'INVALID_INPUT',
      });
    }
    if (text.trim().length > MAX_TEXT_LENGTH) {
      return res.status(400).json({
        error: `អត្ថបទវែងពេក (អតិបរមា ${MAX_TEXT_LENGTH} តួអក្សរ)។`,
        code: 'INPUT_TOO_LONG',
      });
    }
    if (!['en', 'km'].includes(sourceLang) || (targetLang && !['en', 'km'].includes(targetLang))) {
      return res.status(400).json({
        error: 'ភាសាដែលបានជ្រើសរើសមិនត្រឹមត្រូវទេ។ (Supported languages: en, km.)',
        code: 'INVALID_LANGUAGE',
      });
    }
    if (targetLang && targetLang === sourceLang) {
      return res.status(400).json({
        error: 'ភាសាដើម និងភាសាគោលដៅមិនអាចដូចគ្នាបានទេ។',
        code: 'SAME_LANGUAGE',
      });
    }

    if (!ai || !hasConfiguredKey) {
      return res.status(503).json({
        error: 'សេវាកម្មបកប្រែត្រូវការ GEMINI_API_KEY។ សូមកំណត់ GEMINI_API_KEY នៅក្នុង Settings > Secrets។',
        code: 'MISSING_API_KEY',
      });
    }

    try {
      const direction = sourceLang === 'en' ? 'English to Khmer' : 'Khmer to English';
      const interaction = await withTimeout(
        ai.interactions.create({
          model: MODEL_NAME,
          system_instruction: `You are an accurate ${direction} translator. Translate the provided text from ${direction}. Output ONLY the direct, natural translation without quotes, notes, or extra commentary.`,
          input: text.trim(),
          generation_config: { thinking_level: 'low' },
          store: false,
        }),
        timeoutMs
      );

      const translated = interaction.output_text?.trim();
      if (!translated) {
        return res.status(502).json({
          error: 'មិនទទួលបានលទ្ធផលបកប្រែពីសេវាកម្ម AI ទេ។ សូមព្យាយាមម្តងទៀត។',
          code: 'EMPTY_RESPONSE',
        });
      }

      return res.json({ translatedText: translated, provider: 'gemini' });
    } catch (error: any) {
      const status = typeof error?.status === 'number' ? error.status : 500;
      return res.status(status).json({
        error: error?.message || 'ការបកប្រែបរាជ័យ។ សូមព្យាយាមម្តងទៀត។',
        code: error?.code || 'TRANSLATE_ERROR',
      });
    }
  });

  return app;
}

async function startServer() {
  const app = createApp();
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

if (process.env.NODE_ENV !== 'test' && !process.env.VITEST) {
  startServer();
}
