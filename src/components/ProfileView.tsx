import React, { useState } from 'react';
import {
  UserProgress,
  updateSettings,
  clearTranslationHistory,
  clearQuizMistakes,
  resetAllProgress,
} from '../data/db';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  Flame,
  Volume2,
  Shield,
  Trash2,
  Download,
  CheckCircle,
  Smartphone,
  Target,
  Palette,
  Gauge,
  AlertTriangle,
} from 'lucide-react';

interface ProfileViewProps {
  progress: UserProgress;
  setProgress: React.Dispatch<React.SetStateAction<UserProgress>>;
  onOpenQuiz: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ progress, setProgress, onOpenQuiz }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const handleResetConfirm = async () => {
    const fresh = await resetAllProgress();
    setProgress(fresh);
    setShowResetConfirm(false);
    setStatusMessage('បានកំណត់ទិន្នន័យការសិក្សាឡើងវិញរួចរាល់។');
  };

  const handleExportData = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(progress, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'english_khmer_ai_progress.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setStatusMessage('បានទាញយកឯកសារបម្រុងទុកទិន្នន័យរួចរាល់។');
  };

  const handleUpdateSetting = (partial: Partial<UserProgress['settings']>) => {
    const updated = updateSettings(partial, progress);
    setProgress(updated);
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Profile Header Card */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-700 to-teal-600 text-white rounded-full flex items-center justify-center text-xl font-bold shadow-md shrink-0">
          ខ្មែរ
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-900">អ្នកសិក្សាភាសាអង់គ្លេស</h1>
          <p className="text-xs text-slate-500">ឥតគិតថ្លៃ ១០០% • គ្មានការផ្សាយពាណិជ្ជកម្ម</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
              <Flame size={12} className="fill-amber-500" /> ថ្ងៃទី {progress.streak} ជាប់គ្នា
            </span>
          </div>
        </div>
      </div>

      {statusMessage && (
        <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle size={16} className="text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* PWA Install Prompt */}
      {!isInstalled && (isInstallable || isIOS) && (
        <div className="bg-gradient-to-r from-teal-600 to-blue-700 text-white p-4 rounded-2xl shadow-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Smartphone size={22} className="shrink-0" />
            <div>
              <h3 className="text-xs font-bold">ដំឡើងកម្មវិធីលើទូរសព្ទ (PWA)</h3>
              <p className="text-[11px] text-teal-100">បើកប្រើបានលឿន និងរៀនក្រៅបណ្តាញ</p>
            </div>
          </div>
          <button
            onClick={() => (isInstallable ? void install() : setShowIOSGuide(true))}
            className="px-3.5 py-2 bg-white text-blue-700 font-bold text-xs rounded-xl shrink-0"
          >
            ដំឡើង
          </button>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100 text-center space-y-1">
          <div className="text-blue-700 font-extrabold text-xl">{progress.learnedWordsCount}</div>
          <div className="text-[11px] text-slate-500 font-medium">ពាក្យបានរៀន</div>
        </div>
        <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100 text-center space-y-1">
          <div className="text-teal-700 font-extrabold text-xl">{progress.completedLessons.length}</div>
          <div className="text-[11px] text-slate-500 font-medium">មេរៀនចប់</div>
        </div>
        <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100 text-center space-y-1">
          <div className="text-indigo-700 font-extrabold text-xl">{progress.quizScores.length}</div>
          <div className="text-[11px] text-slate-500 font-medium">តេស្តបានធ្វើ</div>
        </div>
      </div>

      {/* Quick Quiz Test Trigger */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-700 text-white p-4 rounded-2xl shadow-sm flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold">ធ្វើតេស្តសំណួរស្ទង់មតិប្រចាំថ្ងៃ</h3>
          <p className="text-xs text-blue-100 mt-0.5">
            កំហុសរក្សាទុក៖ {progress.quizMistakes.length} • ដំណើរការក្រៅបណ្តាញបាន
          </p>
        </div>
        <button
          onClick={onOpenQuiz}
          className="px-4 py-2.5 bg-white text-blue-700 hover:bg-blue-50 font-bold text-xs rounded-xl shadow-sm transition-all whitespace-nowrap"
        >
          ចាប់ផ្តើមតេស្ត
        </button>
      </div>

      {/* Settings Section (All Persisted in IndexedDB / Local Repository) */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
        <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">ការកំណត់ (Settings)</h2>

        <label className="flex items-center justify-between py-2 border-b border-slate-100 cursor-pointer">
          <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
            <Volume2 size={16} className="text-blue-600" />
            <span>សំឡេងអានអង់គ្លេស (TTS Audio)</span>
          </div>
          <input
            type="checkbox"
            checked={progress.settings.soundEnabled}
            onChange={(e) => handleUpdateSetting({ soundEnabled: e.target.checked })}
            className="w-4 h-4 text-blue-600 rounded"
          />
        </label>

        <div className="flex items-center justify-between py-2 border-b border-slate-100">
          <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
            <Gauge size={16} className="text-teal-600" />
            <span>ល្បឿនអានសំឡេង (Speech Rate)</span>
          </div>
          <select
            value={progress.settings.speechRate}
            onChange={(e) => handleUpdateSetting({ speechRate: Number(e.target.value) })}
            className="bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 rounded-xl px-2.5 py-1 focus:outline-none"
          >
            <option value={0.75}>យឺត (0.75x)</option>
            <option value={1}>ធម្មតា (1.0x)</option>
            <option value={1.25}>លឿន (1.25x)</option>
          </select>
        </div>

        <div className="flex items-center justify-between py-2 border-b border-slate-100">
          <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
            <Shield size={16} className="text-emerald-600" />
            <span>ទំហំអក្សរ (Font Size)</span>
          </div>
          <select
            value={progress.settings.fontSize}
            onChange={(e) => handleUpdateSetting({ fontSize: e.target.value as 'normal' | 'large' })}
            className="bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 rounded-xl px-2.5 py-1 focus:outline-none"
          >
            <option value="normal">ធម្មតា (Normal)</option>
            <option value="large">ធំស្រួលអាន (Large)</option>
          </select>
        </div>

        <div className="flex items-center justify-between py-2 border-b border-slate-100">
          <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
            <Palette size={16} className="text-indigo-600" />
            <span>ពណ៌ផ្ទៃកម្មវិធី (Theme)</span>
          </div>
          <select
            value={progress.settings.theme}
            onChange={(e) => handleUpdateSetting({ theme: e.target.value as 'light' | 'cool' })}
            className="bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 rounded-xl px-2.5 py-1 focus:outline-none"
          >
            <option value="light">សភ្លឺ (White)</option>
            <option value="cool">ខៀវស្រទន់ (Cool Blue)</option>
          </select>
        </div>

        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
            <Target size={16} className="text-amber-600" />
            <span>គោលដៅពាក្យប្រចាំថ្ងៃ (Daily Goal)</span>
          </div>
          <select
            value={progress.settings.dailyGoalWords}
            onChange={(e) => handleUpdateSetting({ dailyGoalWords: Number(e.target.value) })}
            className="bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 rounded-xl px-2.5 py-1 focus:outline-none"
          >
            <option value={5}>៥ ពាក្យ</option>
            <option value={10}>១០ ពាក្យ</option>
            <option value={20}>២០ ពាក្យ</option>
            <option value={30}>៣០ ពាក្យ</option>
          </select>
        </div>
      </div>

      {/* Data Management Section */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
        <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">ការគ្រប់គ្រងទិន្នន័យ (IndexedDB)</h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleExportData}
            className="py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition-all flex items-center justify-center gap-1.5"
          >
            <Download size={14} /> បម្រុងទុក (Export)
          </button>
          <button
            onClick={() => {
              setProgress(clearTranslationHistory(clearQuizMistakes(progress)));
              setStatusMessage('បានសម្អាតប្រវត្តិបកប្រែ និងកំហុសតេស្តរួចរាល់។');
            }}
            className="py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs rounded-xl border border-amber-200 transition-all flex items-center justify-center gap-1.5"
          >
            <Trash2 size={14} /> សម្អាតប្រវត្តិ
          </button>
        </div>
        <button
          onClick={() => setShowResetConfirm(true)}
          className="w-full py-2.5 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs rounded-xl border border-red-200 transition-all flex items-center justify-center gap-1.5"
        >
          <Trash2 size={14} /> កំណត់ទិន្នន័យសិក្សាទាំងអស់ឡើងវិញ
        </button>
      </div>

      {/* Privacy & Permissions & Free App Info */}
      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-[11px] text-slate-600">
        <div className="text-xs font-bold text-slate-800">អំពីកម្មវិធី និងភាពឯកជន (English Khmer AI v1.0.0)</div>
        <p>
          • <strong>ឥតគិតថ្លៃសម្រាប់អ្នកប្រើប្រាស់៖</strong> គ្មានកញ្ចប់បង់ប្រាក់ គ្មានការជាវ និងគ្មានការផ្សាយពាណិជ្ជកម្មឡើយ។
        </p>
        <p>
          • <strong>សិទ្ធិមីក្រូហ្វូន៖</strong> កម្មវិធីស្នើសុំមីក្រូហ្វូនតែនៅពេលអ្នកចុចថតសំឡេងហាត់និយាយ ឬបញ្ចូលសំឡេងប៉ុណ្ណោះ។
        </p>
        <p>
          • <strong>កំណត់សម្គាល់សម្រាប់ម្ចាស់កម្មវិធី៖</strong> ការហៅ Gemini API សម្រាប់ AI គ្រូ និងការបកប្រែអនឡាញ អាចមានថ្លៃប្រើប្រាស់ API អាស្រ័យលើគម្រោង Google AI Studio / Cloud របស់ម្ចាស់កម្មវិធី។
        </p>
      </div>

      {/* In-app Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-5 max-w-xs w-full space-y-4 shadow-xl">
            <div className="flex items-center gap-2 text-red-700 font-bold text-sm">
              <AlertTriangle size={20} /> បញ្ជាក់ការកំណត់ឡើងវិញ
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              តើអ្នកពិតជាចង់លុបវឌ្ឍនភាព ពាក្យចំណាំ និងប្រវត្តិសិក្សាទាំងអស់មែនទេ? សកម្មភាពនេះមិនអាចត្រឡប់ក្រោយបានទេ។
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl"
              >
                បោះបង់
              </button>
              <button
                onClick={handleResetConfirm}
                className="flex-1 py-2.5 bg-red-600 text-white font-bold text-xs rounded-xl"
              >
                បញ្ជាក់លុប
              </button>
            </div>
          </div>
        </div>
      )}

      {/* iOS PWA Install Guide Modal */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-5 max-w-xs w-full space-y-3 shadow-xl">
            <h3 className="text-sm font-bold text-slate-900">របៀបដំឡើងលើ iPhone / iPad</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              ១. ចុចប៊ូតុង <strong>Share</strong> នៅខាងក្រោម Safari។<br />
              ២. រំកិលចុះក្រោម រួចចុច <strong>Add to Home Screen</strong>។
            </p>
            <button
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2.5 bg-blue-700 text-white font-bold text-xs rounded-xl"
            >
              យល់ព្រម
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
