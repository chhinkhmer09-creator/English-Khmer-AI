import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import {
  getStoredProgress,
  loadProgressAsync,
  toggleFavoriteWord,
  markLessonCompleted,
  recordWordReview,
  saveQuizScore,
  updateSettings,
  addTranslationHistory,
  resetAllProgress,
} from '../data/db';
import { IndexedDBProgressRepository, STORAGE_KEY } from '../data/repository';
import {
  CURATED_VOCABULARY,
  STRUCTURED_LESSONS,
  GRAMMAR_TOPICS,
  generateDeterministicQuiz,
} from '../data/mockData';
import { createApp } from '../../server';

// Minimal localStorage polyfill for Node Vitest environment
function installMemoryStorage() {
  const store = new Map<string, string>();
  (globalThis as any).localStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => {
      store.clear();
    },
  };
  return store;
}

async function startTestServer(options: Parameters<typeof createApp>[0]) {
  const app = createApp(options);
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const { port } = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve()))),
  };
}

describe('1. Bundled Offline Learning Data Integrity', () => {
  it('contains at least 500 authentic curated English-Khmer words without placeholders', () => {
    expect(CURATED_VOCABULARY.length).toBeGreaterThanOrEqual(500);
    const ids = new Set<string>();
    for (const item of CURATED_VOCABULARY) {
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);
      expect(item.english.trim().length).toBeGreaterThan(0);
      expect(item.khmer.trim().length).toBeGreaterThan(0);
      expect(item.english).not.toMatch(/^English Word \d+$/);
      expect(item.phonetic.startsWith('/')).toBe(true);
    }
  });

  it('includes structured lessons for all 5 proficiency levels', () => {
    const levels = new Set(STRUCTURED_LESSONS.map((l) => l.level));
    expect(levels.has('Beginner')).toBe(true);
    expect(levels.has('Elementary')).toBe(true);
    expect(levels.has('Intermediate')).toBe(true);
    expect(levels.has('Upper Intermediate')).toBe(true);
    expect(levels.has('Advanced')).toBe(true);
  });

  it('covers all 12 English tenses plus sentence structure, parts of speech, questions & negatives', () => {
    const tenses = GRAMMAR_TOPICS.filter((g) => g.category === '12 Tenses');
    expect(tenses.length).toBe(12);
    expect(GRAMMAR_TOPICS.some((g) => g.category === 'Sentence Structure')).toBe(true);
    expect(GRAMMAR_TOPICS.some((g) => g.category === 'Parts of Speech')).toBe(true);
    expect(GRAMMAR_TOPICS.some((g) => g.category === 'Questions & Negatives')).toBe(true);
  });
});

describe('2. Repository Persistence, Favorites, Lessons, Settings & Spaced Repetition', () => {
  beforeEach(() => {
    installMemoryStorage();
  });

  it('persists favorites, completed lessons, and settings across repository reload', async () => {
    let state = getStoredProgress();
    state = toggleFavoriteWord('v20', state);
    state = markLessonCompleted('l1', state);
    state = updateSettings({ fontSize: 'large', soundEnabled: false, speechRate: 0.75 }, state);
    state = addTranslationHistory('Hello', 'សួស្តី', 'en', 'km', 'gemini', state);

    // Simulate closing and reopening the app with a fresh repository instance
    const freshRepo = new IndexedDBProgressRepository();
    const reloaded = await loadProgressAsync(freshRepo);

    expect(reloaded.favoriteWords).toContain('v20');
    expect(reloaded.completedLessons).toContain('l1');
    expect(reloaded.learnedWordsCount).toBe(5);
    expect(reloaded.settings.fontSize).toBe('large');
    expect(reloaded.settings.soundEnabled).toBe(false);
    expect(reloaded.settings.speechRate).toBe(0.75);
    expect(reloaded.translationHistory[0].sourceText).toBe('Hello');
  });

  it('updates spaced repetition mastery and learned word count correctly', () => {
    let state = getStoredProgress();
    const beforeCount = state.learnedWordsCount;

    state = recordWordReview('v5', true, state);
    expect(state.wordMastery['v5'].level).toBe(1);
    expect(state.wordMastery['v5'].reviewCount).toBe(1);
    expect(state.learnedWordsCount).toBe(beforeCount + 1);

    state = recordWordReview('v5', false, state);
    expect(state.wordMastery['v5'].level).toBe(0);
    expect(state.wordMastery['v5'].reviewCount).toBe(2);
  });

  it('increments daily streak on consecutive days and resets on gaps', () => {
    const yesterday = new Date(Date.now() - 24 * 3600 * 1000).toDateString();
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ streak: 4, lastActiveDate: yesterday })
    );
    const nextDay = getStoredProgress();
    expect(nextDay.streak).toBe(5);

    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 3600 * 1000).toDateString();
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ streak: 10, lastActiveDate: threeDaysAgo })
    );
    const afterGap = getStoredProgress();
    expect(afterGap.streak).toBe(1);
  });

  it('resets all progress cleanly', async () => {
    let state = getStoredProgress();
    state = markLessonCompleted('l2', state);
    expect(state.completedLessons).toContain('l2');

    const cleared = await resetAllProgress();
    expect(cleared.completedLessons).toEqual([]);
    expect(cleared.learnedWordsCount).toBe(0);
  });
});

describe('3. Offline Deterministic Quiz Generator & Scoring', () => {
  beforeEach(() => {
    installMemoryStorage();
  });

  it('generates deterministic multi-type quizzes offline', () => {
    const qA = generateDeterministicQuiz(3, 6);
    const qB = generateDeterministicQuiz(3, 6);
    expect(qA).toEqual(qB);
    expect(qA.length).toBe(6);

    const types = new Set(qA.map((q) => q.type));
    expect(types.has('multiple-choice')).toBe(true);
    expect(types.has('listening')).toBe(true);
    expect(types.has('fill-blank')).toBe(true);
    expect(types.has('writing')).toBe(true);
  });

  it('saves exact quiz score and records mistakes without over-counting', () => {
    const state = saveQuizScore(
      'quiz_curated',
      4,
      5,
      [
        {
          questionEn: 'What is "Hello"?',
          questionKm: 'តើ "Hello" ប្រែថាអ្វី?',
          userAnswer: 'លាហើយ',
          correctAnswer: 'សួស្តី',
          explanationKm: 'Hello មានន័យថា សួស្តី។',
        },
      ]
    );
    expect(state.quizScores[0].score).toBe(4);
    expect(state.quizScores[0].total).toBe(5);
    expect(state.quizMistakes.length).toBe(1);
    expect(state.quizMistakes[0].correctAnswer).toBe('សួស្តី');
  });
});

describe('4. Backend Translation & Gemini AI Route Tests', () => {
  let srv: Awaited<ReturnType<typeof startTestServer>> | null = null;

  afterEach(async () => {
    if (srv) {
      await srv.close();
      srv = null;
    }
  });

  it('translates English->Khmer and Khmer->English via Gemini adapter', async () => {
    const mockAi = {
      interactions: {
        create: async ({ system_instruction }: any) => ({
          output_text: system_instruction.includes('English to Khmer') ? 'សួស្តី' : 'Hello',
        }),
      },
    };
    srv = await startTestServer({ aiClient: mockAi, hasApiKey: true });

    const enKm = await fetch(`${srv.baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Hello', sourceLang: 'en', targetLang: 'km' }),
    });
    expect(enKm.status).toBe(200);
    expect(await enKm.json()).toEqual({ translatedText: 'សួស្តី', provider: 'gemini' });

    const kmEn = await fetch(`${srv.baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'សួស្តី', sourceLang: 'km', targetLang: 'en' }),
    });
    expect(kmEn.status).toBe(200);
    expect(await kmEn.json()).toEqual({ translatedText: 'Hello', provider: 'gemini' });
  });

  it('rejects empty input, invalid language, and missing API key cleanly without fabricating translations', async () => {
    srv = await startTestServer({ aiClient: null, hasApiKey: false });

    const health = await fetch(`${srv.baseUrl}/api/health`);
    expect(await health.json()).toMatchObject({ ok: true, geminiConfigured: false });

    const emptyRes = await fetch(`${srv.baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '   ', sourceLang: 'en', targetLang: 'km' }),
    });
    expect(emptyRes.status).toBe(400);

    const invalidLang = await fetch(`${srv.baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Hello', sourceLang: 'fr', targetLang: 'km' }),
    });
    expect(invalidLang.status).toBe(400);

    const missingKey = await fetch(`${srv.baseUrl}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Hello', sourceLang: 'en', targetLang: 'km' }),
    });
    expect(missingKey.status).toBe(503);
    const body = await missingKey.json();
    expect(body.code).toBe('MISSING_API_KEY');
    expect(body.translatedText).toBeUndefined();
  });

  it('handles rate limits and timeouts on backend routes', async () => {
    const slowAi = {
      interactions: {
        create: () => new Promise<{ output_text?: string }>((resolve) => setTimeout(() => resolve({ output_text: 'late' }), 200)),
      },
    };
    srv = await startTestServer({ aiClient: slowAi, hasApiKey: true, timeoutMs: 30, rateLimitMax: 2 });

    const timeoutRes = await fetch(`${srv.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Explain Present Simple', learnerLevel: 'Beginner' }),
    });
    expect(timeoutRes.status).toBe(504);

    const secondRes = await fetch(`${srv.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Hello' }),
    });
    expect(secondRes.status).toBe(504);

    // 3rd request hits rate limit (rateLimitMax: 2)
    const rateLimited = await fetch(`${srv.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Hello again' }),
    });
    expect(rateLimited.status).toBe(429);
  });
});
