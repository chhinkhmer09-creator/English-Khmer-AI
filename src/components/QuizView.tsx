import React, { useState } from 'react';
import { SAMPLE_QUIZZES, generateDeterministicQuiz, QuizQuestion } from '../data/mockData';
import { UserProgress, saveQuizScore, clearQuizMistakes } from '../data/db';
import { speakText } from '../utils/speech';
import {
  Award,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  HelpCircle,
  Volume2,
  Send,
  Trash2,
} from 'lucide-react';

interface QuizViewProps {
  progress: UserProgress;
  setProgress: React.Dispatch<React.SetStateAction<UserProgress>>;
  onBackToLearn: () => void;
}

interface AnswerLogItem {
  question: QuizQuestion;
  userAnswer: string;
  isCorrect: boolean;
}

export const QuizView: React.FC<QuizViewProps> = ({ progress, setProgress, onBackToLearn }) => {
  const [quizMode, setQuizMode] = useState<'curated' | 'offline-gen' | 'mistakes'>('curated');
  const [quizSeed, setQuizSeed] = useState<number>(1);
  const [questions, setQuestions] = useState<QuizQuestion[]>(SAMPLE_QUIZZES);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [writingInput, setWritingInput] = useState('');
  const [score, setScore] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [answersLog, setAnswersLog] = useState<AnswerLogItem[]>([]);
  const [voiceStatus, setVoiceStatus] = useState('');

  const currentQ = questions[currentIndex];

  const startMode = (mode: 'curated' | 'offline-gen' | 'mistakes', nextSeed = quizSeed) => {
    setQuizMode(mode);
    setCurrentIndex(0);
    setSelectedOption(null);
    setWritingInput('');
    setScore(0);
    setIsAnswered(false);
    setQuizFinished(false);
    setAnswersLog([]);
    setVoiceStatus('');

    if (mode === 'curated') {
      setQuestions(SAMPLE_QUIZZES);
    } else if (mode === 'offline-gen') {
      setQuizSeed(nextSeed);
      setQuestions(generateDeterministicQuiz(nextSeed, 6));
    }
  };

  const handlePlayListening = (text: string) => {
    const res = speakText(text, 'en-US', {
      rate: progress.settings.speechRate,
      soundEnabled: progress.settings.soundEnabled,
    });
    if (res.error) {
      setVoiceStatus(res.error);
    } else if (res.voiceName) {
      setVoiceStatus(`សំឡេង៖ ${res.voiceName} (${res.voiceLang})`);
    }
  };

  const handleSelectOption = (index: number) => {
    if (isAnswered || !currentQ || !currentQ.options) return;
    setSelectedOption(index);
    setIsAnswered(true);

    const isCorrect = index === currentQ.correctIndex;
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }

    setAnswersLog((prev) => [
      ...prev,
      {
        question: currentQ,
        userAnswer: currentQ.options![index],
        isCorrect,
      },
    ]);
  };

  const handleSubmitWriting = () => {
    if (isAnswered || !currentQ) return;
    const cleaned = writingInput.trim().toLowerCase();
    if (!cleaned) return;

    setIsAnswered(true);
    const accepted = (currentQ.acceptedAnswers || []).map((a) => a.toLowerCase().trim());
    const isCorrect = accepted.includes(cleaned);
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }

    setAnswersLog((prev) => [
      ...prev,
      {
        question: currentQ,
        userAnswer: writingInput.trim(),
        isCorrect,
      },
    ]);
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setWritingInput('');
      setIsAnswered(false);
      setVoiceStatus('');
    } else {
      // Score is already updated during handleSelectOption / handleSubmitWriting (no double-counting!)
      const finalScore = answersLog.filter((a) => a.isCorrect).length;
      const mistakes = answersLog
        .filter((a) => !a.isCorrect)
        .map((a) => ({
          questionEn: a.question.questionEn,
          questionKm: a.question.questionKm,
          userAnswer: a.userAnswer,
          correctAnswer: a.question.correctAnswerDisplay,
          explanationKm: a.question.explanationKm,
        }));

      setScore(finalScore);
      setQuizFinished(true);
      const quizId = quizMode === 'curated' ? 'quiz_curated' : `quiz_offline_${quizSeed}`;
      const updated = saveQuizScore(quizId, finalScore, questions.length, mistakes, progress);
      setProgress(updated);
    }
  };

  const handleRestart = () => {
    if (quizMode === 'offline-gen') {
      startMode('offline-gen', quizSeed + 1);
    } else {
      startMode('curated');
    }
  };

  if (quizMode === 'mistakes') {
    return (
      <div className="space-y-4 pb-24">
        <div className="flex justify-between items-center bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-xs font-bold text-slate-900">
            កំហុសដែលបានកត់ត្រា ({progress.quizMistakes.length})
          </h2>
          <div className="flex items-center gap-2">
            {progress.quizMistakes.length > 0 && (
              <button
                onClick={() => setProgress(clearQuizMistakes(progress))}
                className="text-[11px] text-red-600 font-semibold flex items-center gap-1"
              >
                <Trash2 size={13} /> សម្អាត
              </button>
            )}
            <button
              onClick={() => startMode('curated')}
              className="text-xs text-blue-700 font-bold"
            >
              ត្រឡប់ទៅតេស្ត
            </button>
          </div>
        </div>

        {progress.quizMistakes.length === 0 ? (
          <div className="bg-white p-6 rounded-2xl border border-slate-100 text-center text-xs text-slate-500">
            មិនមានកំហុសត្រូវរំលឹកទេ! អ្នកធ្វើបានល្អណាស់។
          </div>
        ) : (
          <div className="space-y-2.5">
            {progress.quizMistakes.map((m) => (
              <div key={m.id} className="bg-white p-4 rounded-2xl border border-red-100 space-y-1.5 text-xs">
                <div className="font-bold text-slate-900">{m.questionKm}</div>
                <div className="text-red-600">ចម្លើយរបស់អ្នក៖ {m.userAnswer}</div>
                <div className="text-emerald-700 font-semibold">ចម្លើយត្រឹមត្រូវ៖ {m.correctAnswer}</div>
                <div className="text-[11px] text-slate-500 bg-slate-50 p-2 rounded-lg">{m.explanationKm}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (quizFinished) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="space-y-4 pb-24 text-center">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <div className="w-16 h-16 bg-blue-50 text-blue-700 rounded-full flex items-center justify-center mx-auto">
            <Award size={32} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">លទ្ធផលធ្វើតេស្ត (Quiz Results)</h2>
            <p className="text-xs text-slate-500 mt-1">អ្នកបានបញ្ចប់សំណួរស្ទង់មតិរួចរាល់ហើយ!</p>
          </div>

          <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
            <div className="text-3xl font-extrabold text-blue-700">
              {score} / {questions.length}
            </div>
            <div className="text-xs font-semibold text-blue-800 mt-1">ពិន្ទុរបស់អ្នក៖ {percentage}%</div>
          </div>

          <div className="space-y-2 text-left pt-2">
            <h3 className="text-xs font-bold text-slate-700">ការពិនិត្យចម្លើយឡើងវិញ៖</h3>
            {answersLog.map((log, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-xl border text-xs space-y-1 ${
                  log.isCorrect ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  {log.isCorrect ? (
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle size={16} className="text-red-600 shrink-0" />
                  )}
                  <span className="text-slate-800">
                    សំណួរទី {idx + 1}៖ {log.question.questionKm}
                  </span>
                </div>
                <div className="text-slate-600 pl-5">
                  ចម្លើយរបស់អ្នក៖ <span className="font-semibold">{log.userAnswer}</span>
                  {!log.isCorrect && (
                    <div className="text-emerald-700 mt-0.5">
                      ចម្លើយត្រឹមត្រូវ៖ {log.question.correctAnswerDisplay}
                    </div>
                  )}
                  <div className="text-[11px] text-slate-500 mt-1 italic">{log.question.explanationKm}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleRestart}
              className="flex-1 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <RotateCcw size={16} /> ធ្វើម្តងទៀត
            </button>
            <button
              onClick={onBackToLearn}
              className="flex-1 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              ត្រឡប់ទៅមេរៀន <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24">
      {/* Mode Switcher */}
      <div className="grid grid-cols-3 gap-1.5 bg-slate-200/70 p-1 rounded-2xl">
        <button
          onClick={() => startMode('curated')}
          className={`py-2 rounded-xl text-[11px] font-bold transition-all ${
            quizMode === 'curated' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'
          }`}
        >
          តេស្តស្តង់ដារ
        </button>
        <button
          onClick={() => startMode('offline-gen', quizSeed)}
          className={`py-2 rounded-xl text-[11px] font-bold transition-all ${
            quizMode === 'offline-gen' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600'
          }`}
        >
          តេស្តក្រៅបណ្តាញ
        </button>
        <button
          onClick={() => startMode('mistakes')}
          className="py-2 rounded-xl text-[11px] font-bold text-slate-600 hover:text-slate-900"
        >
          កំហុស ({progress.quizMistakes.length})
        </button>
      </div>

      {/* Quiz Progress Header */}
      <div className="flex justify-between items-center bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100">
        <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
          សំណួរទី {currentIndex + 1} / {questions.length}
        </span>
        <span className="text-[11px] text-slate-500 font-semibold uppercase">{currentQ.type}</span>
        <button onClick={onBackToLearn} className="text-xs text-slate-500 hover:text-slate-700 font-medium">
          បោះបង់
        </button>
      </div>

      {/* Question Card */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
        <div>
          <div className="text-xs text-slate-500 mb-1">{currentQ.questionEn}</div>
          <h2 className="text-base font-bold text-slate-900">{currentQ.questionKm}</h2>
        </div>

        {/* Listening Audio Trigger */}
        {currentQ.type === 'listening' && currentQ.audioText && (
          <div className="space-y-1.5">
            <button
              onClick={() => handlePlayListening(currentQ.audioText!)}
              className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm"
            >
              <Volume2 size={16} /> ចុចស្តាប់សំឡេងសំណួរ
            </button>
            {voiceStatus && <div className="text-[11px] text-slate-500">{voiceStatus}</div>}
          </div>
        )}

        {/* Multiple Choice / Fill-in-the-blank / Listening Options */}
        {currentQ.options && currentQ.type !== 'writing' && (
          <div className="space-y-2.5">
            {currentQ.options.map((opt, idx) => {
              let btnStyle = 'bg-slate-50 border-slate-200 text-slate-800 hover:border-blue-300';
              if (isAnswered) {
                if (idx === currentQ.correctIndex) {
                  btnStyle = 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold';
                } else if (idx === selectedOption) {
                  btnStyle = 'bg-red-50 border-red-300 text-red-900 font-bold';
                } else {
                  btnStyle = 'bg-slate-50 border-slate-200 opacity-50 text-slate-600';
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  disabled={isAnswered}
                  className={`w-full text-left p-3.5 rounded-xl border text-xs transition-all flex items-center justify-between ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {isAnswered && idx === currentQ.correctIndex && (
                    <CheckCircle2 size={18} className="text-emerald-600" />
                  )}
                  {isAnswered && idx === selectedOption && idx !== currentQ.correctIndex && (
                    <XCircle size={18} className="text-red-600" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Writing Input */}
        {currentQ.type === 'writing' && (
          <div className="space-y-2.5">
            <div className="flex gap-2">
              <input
                type="text"
                disabled={isAnswered}
                value={writingInput}
                onChange={(e) => setWritingInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmitWriting()}
                placeholder="សរសេរចម្លើយជាភាសាអង់គ្លេសនៅទីនេះ..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={handleSubmitWriting}
                disabled={isAnswered || !writingInput.trim()}
                className="px-4 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold flex items-center gap-1"
              >
                <Send size={14} /> ផ្ទៀងផ្ទាត់
              </button>
            </div>
            {isAnswered && (
              <div className="text-xs font-semibold text-slate-700">
                ចម្លើយត្រឹមត្រូវ៖ <span className="text-emerald-700">{currentQ.correctAnswerDisplay}</span>
              </div>
            )}
          </div>
        )}

        {/* Explanation Box */}
        {isAnswered && (
          <div className="bg-blue-50 p-3.5 rounded-xl border border-blue-100 space-y-1">
            <div className="text-xs font-bold text-blue-800 flex items-center gap-1">
              <HelpCircle size={16} /> ការពន្យល់៖
            </div>
            <div className="text-xs text-blue-900">{currentQ.explanationKm}</div>
          </div>
        )}

        {/* Next Button */}
        {isAnswered && (
          <button
            onClick={handleNext}
            className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 mt-2"
          >
            {currentIndex + 1 < questions.length ? 'សំណួរបន្ទាប់' : 'មើលលទ្ធផលសរុប'} <ArrowRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
};
