import React, { useState } from 'react';
import { UserProgress } from '../data/db';
import { STRUCTURED_LESSONS, CURATED_VOCABULARY, Lesson } from '../data/mockData';
import { speakText } from '../utils/speech';
import { Flame, BookOpen, ArrowRight, Volume2, Sparkles, CheckCircle2, HelpCircle, Headphones } from 'lucide-react';

interface HomeViewProps {
  progress: UserProgress;
  isOnline: boolean;
  onSelectTab: (tab: string) => void;
  onSelectLesson: (lesson: Lesson) => void;
  onOpenQuiz: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  isOnline,
  onSelectTab,
  onSelectLesson,
  onOpenQuiz,
}) => {
  const [voiceInfo, setVoiceInfo] = useState<string>('');

  const dailyPhrase = {
    en: 'Practice makes perfect.',
    km: 'ការហាត់រៀនធ្វើឱ្យមានភាពល្អឥតខ្ចោះ។',
    phonetic: '/ˈpræktɪs meɪks ˈpɜːrfɪkt/',
  };

  const speakPhrase = (text: string) => {
    const res = speakText(text, 'en-US', {
      rate: progress.settings.speechRate,
      soundEnabled: progress.settings.soundEnabled,
    });
    if (res.error) {
      setVoiceInfo(res.error);
    } else if (res.voiceName) {
      setVoiceInfo(`សំឡេង៖ ${res.voiceName} (${res.voiceLang})`);
    }
  };

  const nextLesson =
    STRUCTURED_LESSONS.find((l) => !progress.completedLessons.includes(l.id)) || STRUCTURED_LESSONS[0];
  const goalTarget = progress.settings.dailyGoalWords || 10;
  const goalProgress = Math.min(100, Math.round((progress.learnedWordsCount / goalTarget) * 100));

  return (
    <div className="space-y-4 pb-20">
      {/* Top Header Card */}
      <div className="bg-gradient-to-r from-blue-800 via-blue-700 to-teal-700 text-white p-5 rounded-2xl shadow-md">
        <div className="flex justify-between items-center mb-3">
          <div>
            <p className="text-teal-100 text-xs font-medium">សួស្តីស្វាគមន៍មកកាន់ 👋</p>
            <h1 className="text-xl font-bold">English Khmer AI</h1>
          </div>
          <div className="flex items-center space-x-1.5 bg-amber-500/20 text-amber-200 px-3 py-1.5 rounded-full text-xs font-semibold border border-amber-300/30">
            <Flame size={16} className="text-amber-300 fill-amber-300" />
            <span>ថ្ងៃទី {progress.streak}</span>
          </div>
        </div>
        <p className="text-xs text-blue-100 mb-4">
          កម្មវិធីរៀនភាសាអង់គ្លេស និងបកប្រែឥតគិតថ្លៃ ១០០% គ្មានការផ្សាយពាណិជ្ជកម្ម។
        </p>
        <div className="grid grid-cols-3 gap-2 bg-white/10 backdrop-blur-sm p-3 rounded-xl text-center">
          <div>
            <div className="text-lg font-bold">{progress.learnedWordsCount}</div>
            <div className="text-[10px] text-blue-100">ពាក្យបានរៀន</div>
          </div>
          <div className="border-x border-white/20">
            <div className="text-lg font-bold">
              {progress.completedLessons.length}/{STRUCTURED_LESSONS.length}
            </div>
            <div className="text-[10px] text-blue-100">មេរៀនចប់</div>
          </div>
          <div>
            <div className="text-lg font-bold">{progress.favoriteWords.length}</div>
            <div className="text-[10px] text-blue-100">ពាក្យចំណាំ</div>
          </div>
        </div>

        {/* Daily Goal Progress Bar */}
        <div className="mt-3 pt-3 border-t border-white/15">
          <div className="flex justify-between text-[11px] text-blue-100 mb-1">
            <span>គោលដៅវាក្យសព្ទ ({progress.learnedWordsCount}/{goalTarget} ពាក្យ)</span>
            <span>{goalProgress}%</span>
          </div>
          <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
            <div
              className="bg-teal-300 h-full rounded-full transition-all duration-300"
              style={{ width: `${goalProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Daily Phrase Card */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full flex items-center gap-1">
            <Sparkles size={13} /> ឃ្លាប្រចាំថ្ងៃ (Daily Phrase)
          </span>
          <button
            onClick={() => speakPhrase(dailyPhrase.en)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
            aria-label="ស្តាប់សំឡេងឃ្លាប្រចាំថ្ងៃ"
          >
            <Volume2 size={18} />
          </button>
        </div>
        <div className="text-base font-bold text-slate-900 mb-0.5">{dailyPhrase.en}</div>
        <div className="text-xs text-slate-500 italic mb-2">{dailyPhrase.phonetic}</div>
        <div className="text-sm font-medium text-blue-800 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
          {dailyPhrase.km}
        </div>
        {voiceInfo && <div className="text-[10px] text-slate-500 mt-1.5">{voiceInfo}</div>}
      </div>

      {/* Quick Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => onSelectTab('translate')}
          className="flex items-center gap-3 p-3.5 bg-gradient-to-br from-teal-600 to-emerald-600 text-white rounded-2xl shadow-sm hover:opacity-95 transition-all text-left"
        >
          <div className="p-2 bg-white/20 rounded-xl">
            <BookOpen size={20} />
          </div>
          <div>
            <div className="text-[11px] opacity-90">{isOnline ? 'អនឡាញ (AI)' : 'វចនានុក្រម'}</div>
            <div className="text-sm font-bold">បកប្រែភាសា</div>
          </div>
        </button>

        <button
          onClick={() => onSelectTab('ai')}
          className="flex items-center gap-3 p-3.5 bg-gradient-to-br from-blue-700 to-indigo-700 text-white rounded-2xl shadow-sm hover:opacity-95 transition-all text-left"
        >
          <div className="p-2 bg-white/20 rounded-xl">
            <Sparkles size={20} />
          </div>
          <div>
            <div className="text-[11px] opacity-90">{isOnline ? 'អនឡាញ (Gemini)' : 'ត្រូវការអ៊ីនធឺណិត'}</div>
            <div className="text-sm font-bold">គ្រូ AI ផ្ទាល់</div>
          </div>
        </button>

        <button
          onClick={onOpenQuiz}
          className="flex items-center gap-3 p-3.5 bg-white border border-slate-200 text-slate-800 rounded-2xl shadow-sm hover:border-blue-300 transition-all text-left"
        >
          <div className="p-2 bg-blue-50 text-blue-700 rounded-xl">
            <HelpCircle size={20} />
          </div>
          <div>
            <div className="text-[11px] text-slate-500">ក្រៅបណ្តាញបាន</div>
            <div className="text-sm font-bold">ធ្វើតេស្តសំណួរ</div>
          </div>
        </button>

        <button
          onClick={() => onSelectTab('learn')}
          className="flex items-center gap-3 p-3.5 bg-white border border-slate-200 text-slate-800 rounded-2xl shadow-sm hover:border-teal-300 transition-all text-left"
        >
          <div className="p-2 bg-teal-50 text-teal-700 rounded-xl">
            <Headphones size={20} />
          </div>
          <div>
            <div className="text-[11px] text-slate-500">{CURATED_VOCABULARY.length} ពាក្យ</div>
            <div className="text-sm font-bold">រៀន &amp; ស្តាប់</div>
          </div>
        </button>
      </div>

      {/* Continue Learning Section */}
      <div>
        <div className="flex justify-between items-center mb-2.5">
          <h2 className="text-sm font-bold text-slate-800">បន្តការសិក្សា</h2>
          <button
            onClick={() => onSelectTab('learn')}
            className="text-xs text-blue-700 font-semibold flex items-center gap-1 hover:underline"
          >
            មើលទាំងអស់ <ArrowRight size={14} />
          </button>
        </div>

        {nextLesson && (
          <button
            onClick={() => onSelectLesson(nextLesson)}
            className="w-full text-left bg-white p-4 rounded-2xl shadow-sm border border-slate-100 hover:border-blue-300 transition-all flex items-center justify-between"
          >
            <div className="flex items-start gap-3">
              <div className="p-3 bg-blue-50 text-blue-700 rounded-xl mt-0.5">
                <BookOpen size={22} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                  {nextLesson.level} • {nextLesson.duration}
                </span>
                <h3 className="text-sm font-bold text-slate-800 mt-1">{nextLesson.titleKm}</h3>
                <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{nextLesson.descriptionKm}</p>
              </div>
            </div>
            <ArrowRight size={18} className="text-slate-400 shrink-0" />
          </button>
        )}
      </div>

      {/* Offline Status Notice */}
      <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-2xl flex items-center gap-3 text-xs text-emerald-800">
        <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
        <div>
          <span className="font-bold">មុខងារក្រៅបណ្តាញដំណើរការ៖</span> មេរៀន {STRUCTURED_LESSONS.length} កម្រិត, វេយ្យាករណ៍ ១២ កាល, តេស្តសំណួរ និងវចនានុក្រម {CURATED_VOCABULARY.length} ពាក្យ រក្សាទុកក្នុងទូរសព្ទរួចជាស្រេច។ គ្រូ AI និងការបកប្រែផ្ទាល់ត្រូវការអ៊ីនធឺណិត។
        </div>
      </div>
    </div>
  );
};
