import {
  UserProgress,
  AppSettings,
  QuizMistakeRecord,
  STORAGE_KEY,
  createDefaultProgress,
  normalizeProgress,
  defaultRepository,
  ProgressRepository,
} from './repository';

export type {
  UserProgress,
  AppSettings,
  TranslationHistoryItem,
  QuizScoreRecord,
  QuizMistakeRecord,
  WordMasteryRecord,
} from './repository';

function updateStreakIfNeeded(progress: UserProgress): { updated: UserProgress; changed: boolean } {
  const today = new Date().toDateString();
  if (progress.lastActiveDate === today) {
    return { updated: progress, changed: false };
  }

  const lastDate = new Date(progress.lastActiveDate);
  const todayDate = new Date(today);
  const diffDays = Math.round((todayDate.getTime() - lastDate.getTime()) / (1000 * 3600 * 24));

  const nextStreak = diffDays === 1 ? progress.streak + 1 : 1;
  return {
    updated: {
      ...progress,
      streak: nextStreak,
      lastActiveDate: today,
    },
    changed: true,
  };
}

export function getStoredProgress(): UserProgress {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = normalizeProgress(JSON.parse(raw));
        const { updated, changed } = updateStreakIfNeeded(parsed);
        if (changed) {
          saveProgress(updated);
        }
        return updated;
      }
    }
  } catch (e) {
    console.error('Error loading progress:', e);
  }

  const def = createDefaultProgress();
  saveProgress(def);
  return def;
}

export async function loadProgressAsync(repo: ProgressRepository = defaultRepository): Promise<UserProgress> {
  const loaded = await repo.load();
  const { updated, changed } = updateStreakIfNeeded(loaded);
  if (changed) {
    await repo.save(updated);
  }
  return updated;
}

export function saveProgress(progress: UserProgress, repo: ProgressRepository = defaultRepository): void {
  const normalized = normalizeProgress(progress);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    }
  } catch (e) {
    console.error('Error saving progress:', e);
  }
  void repo.save(normalized);
}

export function toggleFavoriteWord(wordId: string, current?: UserProgress): UserProgress {
  const progress = current ? normalizeProgress(current) : getStoredProgress();
  const favs = [...progress.favoriteWords];
  const index = favs.indexOf(wordId);
  if (index >= 0) {
    favs.splice(index, 1);
  } else {
    favs.push(wordId);
  }
  const updated = { ...progress, favoriteWords: favs };
  saveProgress(updated);
  return updated;
}

export function recordWordReview(wordId: string, remembered: boolean, current?: UserProgress): UserProgress {
  const progress = current ? normalizeProgress(current) : getStoredProgress();
  const existing = progress.wordMastery[wordId] || { level: 0, nextReviewAt: 0, reviewCount: 0 };
  const nextLevel = remembered ? Math.min(5, existing.level + 1) : Math.max(0, existing.level - 1);
  // Spaced repetition intervals in hours: 4h, 24h, 72h, 168h, 336h, 720h
  const intervalsHours = [1, 4, 24, 72, 168, 336];
  const nextReviewAt = Date.now() + intervalsHours[nextLevel] * 3600 * 1000;

  const isNewlyMastered = existing.level === 0 && remembered;
  const updated: UserProgress = {
    ...progress,
    learnedWordsCount: isNewlyMastered ? progress.learnedWordsCount + 1 : progress.learnedWordsCount,
    wordMastery: {
      ...progress.wordMastery,
      [wordId]: {
        level: nextLevel,
        nextReviewAt,
        reviewCount: existing.reviewCount + 1,
      },
    },
  };
  saveProgress(updated);
  return updated;
}

export function markLessonCompleted(lessonId: string, current?: UserProgress): UserProgress {
  const progress = current ? normalizeProgress(current) : getStoredProgress();
  if (!progress.completedLessons.includes(lessonId)) {
    const updated: UserProgress = {
      ...progress,
      completedLessons: [...progress.completedLessons, lessonId],
      learnedWordsCount: progress.learnedWordsCount + 5,
    };
    saveProgress(updated);
    return updated;
  }
  return progress;
}

export function addTranslationHistory(
  sourceText: string,
  targetText: string,
  sourceLang: string,
  targetLang: string,
  provider?: string,
  current?: UserProgress
): UserProgress {
  const progress = current ? normalizeProgress(current) : getStoredProgress();
  const newItem = {
    id: 'h_' + Math.random().toString(36).substring(2, 9),
    sourceText,
    targetText,
    sourceLang,
    targetLang,
    provider,
    timestamp: Date.now(),
  };
  const updated: UserProgress = {
    ...progress,
    translationHistory: [newItem, ...progress.translationHistory].slice(0, 50),
  };
  saveProgress(updated);
  return updated;
}

export function clearTranslationHistory(current?: UserProgress): UserProgress {
  const progress = current ? normalizeProgress(current) : getStoredProgress();
  const updated: UserProgress = {
    ...progress,
    translationHistory: [],
  };
  saveProgress(updated);
  return updated;
}

export function saveQuizScore(
  quizId: string,
  score: number,
  total: number,
  mistakes: Omit<QuizMistakeRecord, 'id' | 'timestamp'>[] = [],
  current?: UserProgress
): UserProgress {
  const progress = current ? normalizeProgress(current) : getStoredProgress();
  const newMistakes: QuizMistakeRecord[] = mistakes.map((m, idx) => ({
    ...m,
    id: `m_${Date.now()}_${idx}`,
    timestamp: Date.now(),
  }));

  const updated: UserProgress = {
    ...progress,
    quizScores: [
      ...progress.quizScores,
      {
        quizId,
        score,
        total,
        timestamp: Date.now(),
      },
    ],
    quizMistakes: [...newMistakes, ...progress.quizMistakes].slice(0, 50),
  };
  saveProgress(updated);
  return updated;
}

export function clearQuizMistakes(current?: UserProgress): UserProgress {
  const progress = current ? normalizeProgress(current) : getStoredProgress();
  const updated: UserProgress = {
    ...progress,
    quizMistakes: [],
  };
  saveProgress(updated);
  return updated;
}

export function updateSettings(partial: Partial<AppSettings>, current?: UserProgress): UserProgress {
  const progress = current ? normalizeProgress(current) : getStoredProgress();
  const updated: UserProgress = {
    ...progress,
    settings: {
      ...progress.settings,
      ...partial,
    },
  };
  saveProgress(updated);
  return updated;
}

export async function resetAllProgress(repo: ProgressRepository = defaultRepository): Promise<UserProgress> {
  await repo.clear();
  const def = createDefaultProgress();
  await repo.save(def);
  return def;
}
