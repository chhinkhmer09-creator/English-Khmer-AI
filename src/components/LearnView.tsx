import React, { useState } from 'react';
import {
  STRUCTURED_LESSONS,
  GRAMMAR_TOPICS,
  CURATED_VOCABULARY,
  CATEGORIES,
  LESSON_LEVELS,
  Lesson,
  LessonLevel,
} from '../data/mockData';
import { UserProgress, toggleFavoriteWord, markLessonCompleted, recordWordReview } from '../data/db';
import { speakText } from '../utils/speech';
import { ListenSpeakPanel } from './ListenSpeakPanel';
import {
  BookOpen,
  Search,
  Volume2,
  Star,
  CheckCircle,
  ChevronRight,
  ArrowLeft,
  RotateCw,
  Check,
  X,
} from 'lucide-react';

interface LearnViewProps {
  progress: UserProgress;
  setProgress: React.Dispatch<React.SetStateAction<UserProgress>>;
  selectedLessonProp?: Lesson | null;
  onClearSelectedLesson?: () => void;
  onOpenQuiz: (quizId?: string) => void;
}

export const LearnView: React.FC<LearnViewProps> = ({
  progress,
  setProgress,
  selectedLessonProp,
  onClearSelectedLesson,
  onOpenQuiz,
}) => {
  const [subTab, setSubTab] = useState<'lessons' | 'vocabulary' | 'grammar' | 'listen'>('lessons');
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(selectedLessonProp || null);
  const [lessonLevelFilter, setLessonLevelFilter] = useState<'ទាំងអស់' | LessonLevel>('ទាំងអស់');
  const [lessonBanner, setLessonBanner] = useState<string>('');
  const [writingResponses, setWritingResponses] = useState<Record<string, string>>({});
  const [writingFeedback, setWritingFeedback] = useState<Record<string, string>>({});

  // Vocabulary state
  const [vocabSearch, setVocabSearch] = useState('');
  const [vocabCategory, setVocabCategory] = useState('ទាំងអស់');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [vocabLimit, setVocabLimit] = useState(30);
  const [vocabMode, setVocabMode] = useState<'list' | 'flashcard'>('list');
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState('');

  // Grammar filter
  const [grammarCategory, setGrammarCategory] = useState<string>('ទាំងអស់');

  React.useEffect(() => {
    if (selectedLessonProp) {
      setActiveLesson(selectedLessonProp);
      setSubTab('lessons');
    }
  }, [selectedLessonProp]);

  const speak = (text: string) => {
    const res = speakText(text, 'en-US', {
      rate: progress.settings.speechRate,
      soundEnabled: progress.settings.soundEnabled,
    });
    if (res.error) {
      setVoiceFeedback(res.error);
    } else if (res.voiceName) {
      setVoiceFeedback(`សំឡេង៖ ${res.voiceName} (${res.voiceLang})`);
    }
  };

  const handleToggleFav = (wordId: string) => {
    const updated = toggleFavoriteWord(wordId, progress);
    setProgress(updated);
  };

  const handleCompleteLesson = (lessonId: string) => {
    const updated = markLessonCompleted(lessonId, progress);
    setProgress(updated);
    setLessonBanner('អបអរសាទរ! អ្នកបានបញ្ចប់មេរៀននេះដោយជោគជ័យ (+5 ពាក្យ)។');
  };

  const handleCheckWriting = (sectionKey: string) => {
    const text = (writingResponses[sectionKey] || '').trim();
    if (text.length < 4) {
      setWritingFeedback((prev) => ({
        ...prev,
        [sectionKey]: 'សូមសរសេរប្រយោគឱ្យបានពេញលេញជាមុនសិន។',
      }));
      return;
    }
    setWritingFeedback((prev) => ({
      ...prev,
      [sectionKey]: 'ល្អណាស់! អ្នកបានអនុវត្តការសរសេរប្រយោគរួចរាល់។ អាចផ្ទៀងផ្ទាត់ជាមួយឃ្លាគំរូ ឬសួរគ្រូ AI បន្ថែម។',
    }));
  };

  const filteredLessons = STRUCTURED_LESSONS.filter(
    (l) => lessonLevelFilter === 'ទាំងអស់' || l.level === lessonLevelFilter
  );

  const filteredVocab = CURATED_VOCABULARY.filter((item) => {
    const matchCat = vocabCategory === 'ទាំងអស់' || item.category === vocabCategory;
    const matchSearch =
      item.english.toLowerCase().includes(vocabSearch.toLowerCase()) ||
      item.khmer.includes(vocabSearch);
    const matchFav = !onlyFavorites || progress.favoriteWords.includes(item.id);
    return matchCat && matchSearch && matchFav;
  });

  const visibleVocab = filteredVocab.slice(0, vocabLimit);

  // Spaced repetition queue: words due now or never reviewed
  const now = Date.now();
  const reviewPool = filteredVocab.length > 0 ? filteredVocab : CURATED_VOCABULARY;
  const dueCards = reviewPool.filter((w) => {
    const m = progress.wordMastery[w.id];
    return !m || m.nextReviewAt <= now;
  });
  const activeReviewPool = dueCards.length > 0 ? dueCards : reviewPool;
  const currentCard = activeReviewPool[cardIndex % activeReviewPool.length];

  const handleReviewChoice = (remembered: boolean) => {
    if (!currentCard) return;
    const updated = recordWordReview(currentCard.id, remembered, progress);
    setProgress(updated);
    setCardFlipped(false);
    setCardIndex((prev) => (prev + 1) % activeReviewPool.length);
  };

  const filteredGrammar = GRAMMAR_TOPICS.filter(
    (g) => grammarCategory === 'ទាំងអស់' || g.category === grammarCategory
  );

  // Lesson Detail View
  if (activeLesson) {
    const isCompleted = progress.completedLessons.includes(activeLesson.id);
    return (
      <div className="space-y-4 pb-24">
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              setActiveLesson(null);
              setLessonBanner('');
              if (onClearSelectedLesson) onClearSelectedLesson();
            }}
            className="flex items-center gap-1.5 text-slate-600 font-semibold text-xs hover:text-blue-700 bg-white px-3 py-1.5 rounded-xl border border-slate-200"
          >
            <ArrowLeft size={16} /> ថយក្រោយ
          </button>
          <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
            {activeLesson.level}
          </span>
        </div>

        {lessonBanner && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2">
            <CheckCircle size={18} className="text-emerald-600 shrink-0" />
            <span>{lessonBanner}</span>
          </div>
        )}

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <div>
            <span className="text-xs text-slate-500">
              {activeLesson.category} • {activeLesson.duration}
            </span>
            <h1 className="text-lg font-bold text-slate-900 mt-1">{activeLesson.titleKm}</h1>
            <p className="text-xs text-slate-600 mt-1">{activeLesson.descriptionKm}</p>
          </div>

          <hr className="border-slate-100" />

          <div className="space-y-5">
            {activeLesson.content.sections.map((sec, idx) => {
              const secKey = `${activeLesson.id}_${idx}`;
              return (
                <div key={idx} className="space-y-2">
                  <h3 className="text-xs font-bold text-blue-800 bg-blue-50 px-3 py-2 rounded-xl">
                    {sec.titleKm}
                  </h3>
                  {sec.bodyEn && (
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900 leading-relaxed">{sec.bodyEn}</p>
                      <button
                        onClick={() => speak(sec.bodyEn!)}
                        className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-full shrink-0"
                        aria-label="ស្តាប់អត្ថបទអង់គ្លេស"
                      >
                        <Volume2 size={16} />
                      </button>
                    </div>
                  )}
                  {sec.bodyKm && <p className="text-xs text-slate-700 leading-relaxed px-1">{sec.bodyKm}</p>}

                  {sec.items && (
                    <div className="space-y-2 mt-2">
                      {sec.items.map((item, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100"
                        >
                          <div className="w-full">
                            {item.speaker && (
                              <span className="text-[10px] font-bold text-blue-600 block">{item.speaker}</span>
                            )}
                            <div className="text-xs font-bold text-slate-900 flex items-center justify-between gap-2">
                              <span>{item.en}</span>
                              <button
                                onClick={() => speak(item.en)}
                                className="text-blue-600 hover:bg-blue-100 p-1 rounded-full shrink-0"
                                aria-label="ស្តាប់សំឡេង"
                              >
                                <Volume2 size={15} />
                              </button>
                            </div>
                            <div className="text-xs text-slate-600 mt-0.5">{item.km}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {sec.type === 'writing' && sec.writingPromptKm && (
                    <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100 space-y-2">
                      <p className="text-xs font-medium text-indigo-900">{sec.writingPromptKm}</p>
                      <input
                        type="text"
                        value={writingResponses[secKey] || ''}
                        onChange={(e) =>
                          setWritingResponses((prev) => ({ ...prev, [secKey]: e.target.value }))
                        }
                        placeholder={sec.writingHintEn || 'Write your English sentence...'}
                        className="w-full bg-white border border-indigo-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
                      />
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-slate-500">គំរូ៖ {sec.writingHintEn}</span>
                        <button
                          onClick={() => handleCheckWriting(secKey)}
                          className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-[11px] font-bold"
                        >
                          ពិនិត្យការសរសេរ
                        </button>
                      </div>
                      {writingFeedback[secKey] && (
                        <div className="text-[11px] text-indigo-800 bg-white p-2 rounded-lg border border-indigo-100">
                          {writingFeedback[secKey]}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-3 flex flex-col gap-2.5">
            {!isCompleted ? (
              <button
                onClick={() => handleCompleteLesson(activeLesson.id)}
                className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle size={18} /> សម្គាល់ថាបានបញ្ចប់មេរៀននេះ
              </button>
            ) : (
              <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-center text-xs font-bold flex items-center justify-center gap-2">
                <CheckCircle size={18} className="text-emerald-600" /> អ្នកបានបញ្ចប់មេរៀននេះរួចរាល់ហើយ
              </div>
            )}

            <button
              onClick={() => onOpenQuiz()}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm transition-all text-xs"
            >
              ធ្វើតេស្តសំណួរស្ទង់មតិប្រចាំមេរៀន
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24">
      {/* Sub Tabs Header */}
      <div className="grid grid-cols-4 bg-slate-200/70 p-1 rounded-2xl gap-1">
        <button
          onClick={() => setSubTab('lessons')}
          className={`py-2 text-[11px] font-bold rounded-xl transition-all ${
            subTab === 'lessons' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          មេរៀន
        </button>
        <button
          onClick={() => setSubTab('vocabulary')}
          className={`py-2 text-[11px] font-bold rounded-xl transition-all ${
            subTab === 'vocabulary' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          ពាក្យ ({CURATED_VOCABULARY.length})
        </button>
        <button
          onClick={() => setSubTab('grammar')}
          className={`py-2 text-[11px] font-bold rounded-xl transition-all ${
            subTab === 'grammar' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          វេយ្យាករណ៍
        </button>
        <button
          onClick={() => setSubTab('listen')}
          className={`py-2 text-[11px] font-bold rounded-xl transition-all ${
            subTab === 'listen' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          ស្តាប់/និយាយ
        </button>
      </div>

      {voiceFeedback && (
        <div className="bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-xl text-[11px] text-blue-800">
          {voiceFeedback}
        </div>
      )}

      {/* LESSONS LIST */}
      {subTab === 'lessons' && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold text-slate-800">មេរៀនតាមកម្រិត (៥ កម្រិត)</h2>
            <span className="text-xs text-slate-500">
              {progress.completedLessons.length}/{STRUCTURED_LESSONS.length} ចប់
            </span>
          </div>

          <div className="flex overflow-x-auto gap-1.5 pb-1 no-scrollbar">
            {LESSON_LEVELS.map((lvl) => (
              <button
                key={lvl}
                onClick={() => setLessonLevelFilter(lvl)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap transition-all ${
                  lessonLevelFilter === lvl
                    ? 'bg-blue-700 text-white'
                    : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {filteredLessons.map((lesson) => {
              const completed = progress.completedLessons.includes(lesson.id);
              return (
                <button
                  key={lesson.id}
                  onClick={() => setActiveLesson(lesson)}
                  className="w-full text-left bg-white p-4 rounded-2xl shadow-sm border border-slate-100 hover:border-blue-300 transition-all flex items-center justify-between"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-3 rounded-xl mt-0.5 ${
                        completed ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-700'
                      }`}
                    >
                      {completed ? <CheckCircle size={20} /> : <BookOpen size={20} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                          {lesson.level}
                        </span>
                        <span className="text-[10px] text-slate-400">{lesson.duration}</span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 mt-1">{lesson.titleKm}</h3>
                      <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{lesson.descriptionKm}</p>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-slate-400 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* VOCABULARY LIBRARY & SPACED REPETITION */}
      {subTab === 'vocabulary' && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <button
              onClick={() => setVocabMode('list')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold border ${
                vocabMode === 'list'
                  ? 'bg-blue-700 text-white border-blue-700'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              បញ្ជីពាក្យ ({filteredVocab.length})
            </button>
            <button
              onClick={() => {
                setVocabMode('flashcard');
                setCardFlipped(false);
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-bold border ${
                vocabMode === 'flashcard'
                  ? 'bg-teal-600 text-white border-teal-600'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              រំលឹក Flashcards ({dueCards.length})
            </button>
          </div>

          {vocabMode === 'flashcard' && currentCard ? (
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4 text-center">
              <div className="flex justify-between items-center text-xs text-slate-500">
                <span>កាតទី {(cardIndex % activeReviewPool.length) + 1} / {activeReviewPool.length}</span>
                <span>កម្រិតចងចាំ៖ {progress.wordMastery[currentCard.id]?.level ?? 0}/5</span>
              </div>

              <div
                onClick={() => setCardFlipped(!cardFlipped)}
                className="min-h-[170px] bg-gradient-to-br from-blue-50 to-teal-50 rounded-2xl border border-blue-100 p-5 flex flex-col items-center justify-center cursor-pointer space-y-2"
              >
                <div className="text-2xl font-extrabold text-slate-900">{currentCard.english}</div>
                <div className="text-xs text-slate-500 italic">{currentCard.phonetic}</div>
                {cardFlipped ? (
                  <div className="pt-2 space-y-1">
                    <div className="text-base font-bold text-blue-800">{currentCard.khmer}</div>
                    <div className="text-xs text-slate-600">{currentCard.exampleEn}</div>
                    <div className="text-xs text-slate-500">{currentCard.exampleKm}</div>
                  </div>
                ) : (
                  <div className="text-xs text-blue-600 font-medium pt-2 flex items-center gap-1">
                    <RotateCw size={13} /> ចុចដើម្បីបង្ហាញអត្ថន័យខ្មែរ
                  </div>
                )}
              </div>

              <div className="flex justify-center">
                <button
                  onClick={() => speak(currentCard.english)}
                  className="px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <Volume2 size={16} /> ស្តាប់សំឡេង
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleReviewChoice(false)}
                  className="py-2.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <X size={15} /> រៀនម្តងទៀត
                </button>
                <button
                  onClick={() => handleReviewChoice(true)}
                  className="py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Check size={15} /> ចាំហើយ
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={vocabSearch}
                    onChange={(e) => {
                      setVocabSearch(e.target.value);
                      setVocabLimit(30);
                    }}
                    placeholder="ស្វែងរកពាក្យអង់គ្លេស ឬ ខ្មែរ..."
                    className="w-full bg-white pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <button
                  onClick={() => setOnlyFavorites(!onlyFavorites)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 border transition-all ${
                    onlyFavorites
                      ? 'bg-amber-500 text-white border-amber-500'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  <Star size={14} className={onlyFavorites ? 'fill-white' : ''} />
                  <span>({progress.favoriteWords.length})</span>
                </button>
              </div>

              <div className="flex overflow-x-auto gap-1.5 pb-1 no-scrollbar">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setVocabCategory(cat);
                      setVocabLimit(30);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                      vocabCategory === cat
                        ? 'bg-blue-700 text-white shadow-sm'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                {visibleVocab.map((item) => {
                  const isFav = progress.favoriteWords.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between gap-2"
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-slate-900">{item.english}</span>
                          <span className="text-xs text-slate-400">{item.phonetic}</span>
                          <button
                            onClick={() => speak(item.english)}
                            className="text-blue-600 hover:bg-blue-50 p-1 rounded-full"
                            aria-label={`ស្តាប់ពាក្យ ${item.english}`}
                          >
                            <Volume2 size={16} />
                          </button>
                        </div>
                        <div className="text-xs font-semibold text-blue-700">{item.khmer}</div>
                        <div className="text-[11px] text-slate-500 bg-slate-50 p-1.5 rounded-lg border border-slate-100 mt-1">
                          "{item.exampleEn}" — {item.exampleKm}
                        </div>
                      </div>

                      <button
                        onClick={() => handleToggleFav(item.id)}
                        aria-label="រក្សាទុកពាក្យចំណាំ"
                        className={`p-2 rounded-xl border transition-colors shrink-0 ${
                          isFav
                            ? 'bg-amber-50 text-amber-500 border-amber-200'
                            : 'bg-slate-50 text-slate-400 border-slate-200'
                        }`}
                      >
                        <Star size={18} className={isFav ? 'fill-amber-400 text-amber-500' : ''} />
                      </button>
                    </div>
                  );
                })}

                {filteredVocab.length > vocabLimit && (
                  <button
                    onClick={() => setVocabLimit((prev) => prev + 30)}
                    className="w-full py-2.5 bg-white border border-slate-200 text-blue-700 font-bold text-xs rounded-xl hover:bg-slate-50"
                  >
                    បង្ហាញបន្ថែម ៣០ ពាក្យ ({filteredVocab.length - vocabLimit} ពាក្យទៀត)
                  </button>
                )}

                {filteredVocab.length === 0 && (
                  <div className="text-center py-10 text-slate-400 text-xs">
                    មិនមានពាក្យដែលអ្នកស្វែងរកទេ។
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* GRAMMAR TOPICS (12 Tenses + Structure + POS + Questions/Negatives) */}
      {subTab === 'grammar' && (
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-slate-800">វេយ្យាករណ៍អង់គ្លេស (១២ កាល &amp; រចនាសម្ព័ន្ធ)</h2>
          <div className="flex overflow-x-auto gap-1.5 pb-1 no-scrollbar">
            {['ទាំងអស់', '12 Tenses', 'Sentence Structure', 'Parts of Speech', 'Questions & Negatives'].map(
              (cat) => (
                <button
                  key={cat}
                  onClick={() => setGrammarCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap ${
                    grammarCategory === cat
                      ? 'bg-indigo-700 text-white'
                      : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          <div className="space-y-3">
            {filteredGrammar.map((topic) => (
              <div key={topic.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                    {topic.level} • {topic.category}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  {topic.titleKm} ({topic.titleEn})
                </h3>
                <p className="text-xs text-slate-600">{topic.summaryKm}</p>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 font-mono text-xs text-blue-800">
                  {topic.structureEn}
                </div>
                <div className="space-y-1.5 pt-1">
                  <div className="text-xs font-bold text-slate-700">ឧទាហរណ៍៖</div>
                  {topic.examples.map((ex, i) => (
                    <div key={i} className="text-xs bg-blue-50/50 p-2.5 rounded-xl border border-blue-100 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">{ex.en}</span>
                        <button
                          onClick={() => speak(ex.en)}
                          className="text-blue-600 p-1 rounded-full hover:bg-blue-100 shrink-0"
                          aria-label="ស្តាប់ឧទាហរណ៍"
                        >
                          <Volume2 size={14} />
                        </button>
                      </div>
                      <div className="text-slate-700">{ex.km}</div>
                      <div className="text-[11px] text-slate-500">{ex.explanationKm}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LISTENING & PRONUNCIATION */}
      {subTab === 'listen' && <ListenSpeakPanel progress={progress} />}
    </div>
  );
};
