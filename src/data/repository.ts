export interface TranslationHistoryItem {
  id: string;
  sourceText: string;
  targetText: string;
  sourceLang: string;
  targetLang: string;
  provider?: string;
  timestamp: number;
}

export interface QuizScoreRecord {
  quizId: string;
  score: number;
  total: number;
  timestamp: number;
}

export interface QuizMistakeRecord {
  id: string;
  questionEn: string;
  questionKm: string;
  userAnswer: string;
  correctAnswer: string;
  explanationKm: string;
  timestamp: number;
}

export interface WordMasteryRecord {
  level: number; // 0-5
  nextReviewAt: number;
  reviewCount: number;
}

export interface AppSettings {
  soundEnabled: boolean;
  fontSize: 'normal' | 'large';
  theme: 'light' | 'cool';
  dailyGoalWords: number;
  speechRate: number;
}

export interface UserProgress {
  streak: number;
  lastActiveDate: string;
  completedLessons: string[];
  favoriteWords: string[];
  wordMastery: Record<string, WordMasteryRecord>;
  learnedWordsCount: number;
  translationHistory: TranslationHistoryItem[];
  quizScores: QuizScoreRecord[];
  quizMistakes: QuizMistakeRecord[];
  settings: AppSettings;
}

export interface ProgressRepository {
  load(): Promise<UserProgress>;
  save(progress: UserProgress): Promise<void>;
  clear(): Promise<void>;
}

export const STORAGE_KEY = 'english_khmer_ai_user_progress_v1';
const IDB_NAME = 'english_khmer_ai_db';
const IDB_STORE = 'user_state';
const IDB_KEY = 'progress_v1';

export function createDefaultProgress(): UserProgress {
  return {
    streak: 1,
    lastActiveDate: new Date().toDateString(),
    completedLessons: [],
    favoriteWords: ['v1', 'v3', 'v11'],
    wordMastery: {},
    learnedWordsCount: 0,
    translationHistory: [],
    quizScores: [],
    quizMistakes: [],
    settings: {
      soundEnabled: true,
      fontSize: 'normal',
      theme: 'light',
      dailyGoalWords: 10,
      speechRate: 1.0,
    },
  };
}

export function normalizeProgress(raw: Partial<UserProgress> | null | undefined): UserProgress {
  const def = createDefaultProgress();
  if (!raw || typeof raw !== 'object') return def;

  return {
    streak: typeof raw.streak === 'number' && raw.streak >= 1 ? raw.streak : 1,
    lastActiveDate: typeof raw.lastActiveDate === 'string' ? raw.lastActiveDate : def.lastActiveDate,
    completedLessons: Array.isArray(raw.completedLessons) ? raw.completedLessons : [],
    favoriteWords: Array.isArray(raw.favoriteWords) ? raw.favoriteWords : def.favoriteWords,
    wordMastery: raw.wordMastery && typeof raw.wordMastery === 'object' ? raw.wordMastery : {},
    learnedWordsCount: typeof raw.learnedWordsCount === 'number' ? raw.learnedWordsCount : 0,
    translationHistory: Array.isArray(raw.translationHistory) ? raw.translationHistory : [],
    quizScores: Array.isArray(raw.quizScores) ? raw.quizScores : [],
    quizMistakes: Array.isArray(raw.quizMistakes) ? raw.quizMistakes : [],
    settings: {
      soundEnabled: raw.settings?.soundEnabled ?? true,
      fontSize: raw.settings?.fontSize === 'large' ? 'large' : 'normal',
      theme: raw.settings?.theme === 'cool' ? 'cool' : 'light',
      dailyGoalWords: typeof raw.settings?.dailyGoalWords === 'number' ? raw.settings.dailyGoalWords : 10,
      speechRate: typeof raw.settings?.speechRate === 'number' ? raw.settings.speechRate : 1.0,
    },
  };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable'));
      return;
    }
    const request = indexedDB.open(IDB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
  });
}

export class IndexedDBProgressRepository implements ProgressRepository {
  async load(): Promise<UserProgress> {
    try {
      const db = await openDatabase();
      const data = await new Promise<UserProgress | null>((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const store = tx.objectStore(IDB_STORE);
        const req = store.get(IDB_KEY);
        req.onsuccess = () => resolve((req.result as UserProgress) || null);
        req.onerror = () => reject(req.error);
      });
      db.close();

      if (data) {
        return normalizeProgress(data);
      }
    } catch {
      // Fallback to localStorage below
    }

    // Fallback or first-time migration from localStorage
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = normalizeProgress(JSON.parse(raw));
          await this.save(parsed);
          return parsed;
        }
      }
    } catch {
      // Ignore parse errors
    }

    const def = createDefaultProgress();
    await this.save(def);
    return def;
  }

  async save(progress: UserProgress): Promise<void> {
    const normalized = normalizeProgress(progress);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      }
    } catch {
      // Ignore quota errors
    }

    try {
      const db = await openDatabase();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        const store = tx.objectStore(IDB_STORE);
        const req = store.put(normalized, IDB_KEY);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
      db.close();
    } catch {
      // Already backed up in localStorage when IndexedDB is unavailable
    }
  }

  async clear(): Promise<void> {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore
    }

    try {
      const db = await openDatabase();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        const store = tx.objectStore(IDB_STORE);
        const req = store.delete(IDB_KEY);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
      db.close();
    } catch {
      // ignore
    }
  }
}

export const defaultRepository: ProgressRepository = new IndexedDBProgressRepository();
