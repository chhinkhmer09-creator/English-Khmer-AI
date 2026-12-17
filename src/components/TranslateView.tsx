import React, { useState } from 'react';
import { UserProgress, addTranslationHistory, clearTranslationHistory } from '../data/db';
import { CURATED_VOCABULARY } from '../data/mockData';
import { speakText } from '../utils/speech';
import {
  Languages,
  Volume2,
  Copy,
  Share2,
  ArrowRightLeft,
  Mic,
  RefreshCw,
  AlertCircle,
  Check,
  WifiOff,
  Trash2,
  X,
} from 'lucide-react';

interface TranslateViewProps {
  progress: UserProgress;
  setProgress: React.Dispatch<React.SetStateAction<UserProgress>>;
  isOnline: boolean;
}

export const TranslateView: React.FC<TranslateViewProps> = ({ progress, setProgress, isOnline }) => {
  const [sourceLang, setSourceLang] = useState<'en' | 'km'>('en');
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [providerLabel, setProviderLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const targetLang = sourceLang === 'en' ? 'km' : 'en';

  const handleSwap = () => {
    const nextSource = sourceLang === 'en' ? 'km' : 'en';
    setSourceLang(nextSource);
    if (translatedText) {
      setInputText(translatedText);
      setTranslatedText(inputText);
    }
    setErrorMsg('');
    setStatusMsg('');
  };

  const handleClear = () => {
    setInputText('');
    setTranslatedText('');
    setProviderLabel('');
    setErrorMsg('');
    setStatusMsg('');
  };

  // Exact offline dictionary lookup (never fabricates unknown translations)
  const lookupOfflineDictionary = (query: string): string | null => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return null;
    if (sourceLang === 'en') {
      const match = CURATED_VOCABULARY.find((v) => v.english.toLowerCase() === trimmed);
      return match ? match.khmer : null;
    } else {
      const match = CURATED_VOCABULARY.find((v) => v.khmer.includes(query.trim()));
      return match ? match.english : null;
    }
  };

  const handleTranslate = async () => {
    const trimmed = inputText.trim();
    if (!trimmed) {
      setErrorMsg('សូមវាយបញ្ចូលអត្ថបទជាមុនសិន មុនពេលចុចបកប្រែ។');
      return;
    }
    if (trimmed.length > 2000) {
      setErrorMsg('អត្ថបទវែងពេក (អតិបរមា ២០០០ តួអក្សរ)។');
      return;
    }

    setErrorMsg('');
    setStatusMsg('');

    // If offline, check exact local dictionary ONLY; never fabricate translations
    if (!isOnline) {
      const dictHit = lookupOfflineDictionary(trimmed);
      if (dictHit) {
        setTranslatedText(dictHit);
        setProviderLabel('វចនានុក្រមក្នុងទូរសព្ទ (Offline Dictionary)');
        const updated = addTranslationHistory(trimmed, dictHit, sourceLang, targetLang, 'offline-dictionary', progress);
        setProgress(updated);
      } else {
        setTranslatedText('');
        setProviderLabel('');
        setErrorMsg('អ្នកកំពុងស្ថិតក្នុងរបៀបក្រៅបណ្តាញ (Offline) ហើយពាក្យ/ប្រយោគនេះមិនមានក្នុងវចនានុក្រមទេ។ សូមភ្ជាប់អ៊ីនធឺណិតដើម្បីបកប្រែតាម AI។');
      }
      return;
    }

    setLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);

    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          text: trimmed,
          sourceLang,
          targetLang,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'ការបកប្រែបរាជ័យ។');
      }

      setTranslatedText(data.translatedText);
      setProviderLabel('Gemini AI Translator (Online)');

      const updated = addTranslationHistory(trimmed, data.translatedText, sourceLang, targetLang, data.provider, progress);
      setProgress(updated);
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setErrorMsg('សំណើបកប្រែអស់ពេលរង់ចាំ (Timeout)។ សូមចុចព្យាយាមម្តងទៀត។');
      } else {
        setErrorMsg(err?.message || 'មានបញ្ហាបណ្តាញអ៊ីនធឺណិតក្នុងការបកប្រែ។');
      }
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  };

  const handleSpeak = (text: string, lang: 'en' | 'km') => {
    const res = speakText(text, lang === 'en' ? 'en-US' : 'km-KH', {
      rate: progress.settings.speechRate,
      soundEnabled: progress.settings.soundEnabled,
    });
    if (res.error) {
      setStatusMsg(res.error);
    } else if (res.voiceName) {
      setStatusMsg(`កំពុងអាន៖ ${res.voiceName} (${res.voiceLang})`);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setStatusMsg('បានចម្លងអត្ថបទរួចរាល់!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMsg('មិនអាចចម្លងអត្ថបទបានទេ។');
    }
  };

  const handleShare = async (text: string) => {
    const shareContent = `${inputText.trim()}\n→ ${text}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'English Khmer AI',
          text: shareContent,
        });
        setStatusMsg('បានចែករំលែកដោយជោគជ័យ!');
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }
    await handleCopy(shareContent);
  };

  const startVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setErrorMsg('កម្មវិធីរុករកនេះមិនគាំទ្រការនិយាយបញ្ចូលអត្ថបទ (Speech Recognition) ទេ។ សូមវាយបញ្ចូលដោយដៃ។');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = sourceLang === 'en' ? 'en-US' : 'km-KH';
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsRecording(true);
        setErrorMsg('');
      };
      recognition.onend = () => setIsRecording(false);
      recognition.onerror = (e: any) => {
        setIsRecording(false);
        if (e?.error === 'not-allowed') {
          setErrorMsg('សិទ្ធិមីក្រូហ្វូនត្រូវបានបដិសេធ។ សូមអនុញ្ញាតមីក្រូហ្វូនក្នុងការកំណត់កម្មវិធីរុករក។');
        } else {
          setErrorMsg('មិនអាចចាប់យកសំឡេងបានទេ។ សូមព្យាយាមម្តងទៀត។');
        }
      };
      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setInputText(transcript);
        }
      };

      recognition.start();
    } catch {
      setIsRecording(false);
      setErrorMsg('មិនអាចចាប់ផ្តើមមីក្រូហ្វូនបានទេ។');
    }
  };

  const handleClearHistory = () => {
    const updated = clearTranslationHistory(progress);
    setProgress(updated);
    setStatusMsg('បានលុបប្រវត្តិការបកប្រែរួចរាល់។');
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Online/Offline Header Badge */}
      <div className="flex justify-between items-center bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100">
        <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <Languages size={18} className="text-blue-700" />
          {sourceLang === 'en' ? 'អង់គ្លេស (English)' : 'ខ្មែរ (Khmer)'}
        </span>
        <button
          onClick={handleSwap}
          className="p-2 bg-blue-50 text-blue-700 rounded-full hover:bg-blue-100 transition-colors"
          aria-label="ប្តូរទិសដៅភាសា"
        >
          <ArrowRightLeft size={16} />
        </button>
        <span className="text-xs font-bold text-slate-700">
          {targetLang === 'km' ? 'ខ្មែរ (Khmer)' : 'អង់គ្លេស (English)'}
        </span>
      </div>

      {!isOnline && (
        <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-xs text-amber-800 flex items-center gap-2">
          <WifiOff size={16} className="text-amber-600 shrink-0" />
          <span>របៀបក្រៅបណ្តាញ៖ អាចស្វែងរកបានតែពាក្យក្នុងវចនានុក្រមប៉ុណ្ណោះ។ ការបកប្រែប្រយោគ AI ត្រូវការអ៊ីនធឺណិត។</span>
        </div>
      )}

      {/* Input Box */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-xs font-semibold text-slate-500">
            អត្ថបទដើម ({inputText.length}/2000)
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={startVoiceInput}
              className={`p-2 rounded-xl transition-colors ${
                isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              aria-label="និយាយបញ្ចូលអត្ថបទ"
            >
              <Mic size={16} />
            </button>
            {inputText && (
              <button
                onClick={() => handleSpeak(inputText, sourceLang)}
                className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100"
                aria-label="ស្តាប់អត្ថបទដើម"
              >
                <Volume2 size={16} />
              </button>
            )}
            {inputText && (
              <button
                onClick={handleClear}
                className="p-2 bg-slate-100 text-slate-500 rounded-xl hover:bg-slate-200"
                aria-label="សម្អាតអត្ថបទ"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        <textarea
          rows={3}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={sourceLang === 'en' ? 'វាយបញ្ចូលអត្ថបទអង់គ្លេសនៅទីនេះ...' : 'វាយបញ្ចូលអត្ថបទខ្មែរនៅទីនេះ...'}
          className="w-full text-sm text-slate-900 focus:outline-none resize-none bg-slate-50 p-3 rounded-xl border border-slate-200"
        />

        <div className="flex justify-between items-center pt-1">
          <button
            onClick={handleClear}
            className="text-xs text-slate-500 hover:text-slate-700 font-medium"
          >
            សម្អាតទាំងអស់
          </button>
          <button
            onClick={handleTranslate}
            disabled={loading}
            className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
          >
            {loading && <RefreshCw size={14} className="animate-spin" />}
            បកប្រែ (Translate)
          </button>
        </div>
      </div>

      {/* Error State with Retry */}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 p-3 rounded-xl text-xs text-red-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} className="text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          {inputText.trim() && isOnline && (
            <button
              onClick={handleTranslate}
              className="px-2.5 py-1 bg-white border border-red-200 text-red-700 font-bold rounded-lg shrink-0 hover:bg-red-100"
            >
              សាកម្តងទៀត
            </button>
          )}
        </div>
      )}

      {statusMsg && !errorMsg && (
        <div className="bg-blue-50 border border-blue-200 px-3 py-2 rounded-xl text-[11px] text-blue-800">
          {statusMsg}
        </div>
      )}

      {/* Output Box */}
      {translatedText && (
        <div className="bg-gradient-to-br from-blue-50 to-teal-50 p-4 rounded-2xl shadow-sm border border-blue-100 space-y-3">
          <div className="flex justify-between items-center">
            <div>
              <span className="text-xs font-bold text-blue-800 block">លទ្ធផលបកប្រែ</span>
              {providerLabel && <span className="text-[10px] text-slate-500">{providerLabel}</span>}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleSpeak(translatedText, targetLang)}
                className="p-2 bg-white text-blue-600 rounded-xl shadow-sm hover:bg-blue-50"
                aria-label="ស្តាប់លទ្ធផលបកប្រែ"
              >
                <Volume2 size={16} />
              </button>
              <button
                onClick={() => handleCopy(translatedText)}
                className="p-2 bg-white text-blue-600 rounded-xl shadow-sm hover:bg-blue-50"
                aria-label="ចម្លងលទ្ធផល"
              >
                {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
              </button>
              <button
                onClick={() => handleShare(translatedText)}
                className="p-2 bg-white text-teal-600 rounded-xl shadow-sm hover:bg-teal-50"
                aria-label="ចែករំលែក"
              >
                <Share2 size={16} />
              </button>
            </div>
          </div>
          <div className="text-sm font-bold text-slate-900 bg-white p-3.5 rounded-xl border border-blue-100 select-text">
            {translatedText}
          </div>
        </div>
      )}

      {/* Translation History */}
      <div className="space-y-2 pt-2">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold text-slate-700">
            ប្រវត្តិការបកប្រែ ({progress.translationHistory.length})
          </h3>
          {progress.translationHistory.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="text-[11px] text-red-600 hover:underline flex items-center gap-1"
            >
              <Trash2 size={12} /> លុបប្រវត្តិ
            </button>
          )}
        </div>
        <div className="space-y-2">
          {progress.translationHistory.length === 0 ? (
            <div className="bg-white p-4 rounded-xl border border-slate-100 text-center text-xs text-slate-400">
              មិនទាន់មានប្រវត្តិការបកប្រែទេ។
            </div>
          ) : (
            progress.translationHistory.slice(0, 15).map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setSourceLang(item.sourceLang === 'km' ? 'km' : 'en');
                  setInputText(item.sourceText);
                  setTranslatedText(item.targetText);
                }}
                className="w-full text-left bg-white p-3 rounded-xl shadow-sm border border-slate-100 hover:border-blue-300 transition-all flex justify-between items-center"
              >
                <div className="space-y-0.5 truncate pr-2">
                  <div className="text-xs font-semibold text-slate-900 truncate">{item.sourceText}</div>
                  <div className="text-xs text-blue-700 truncate">{item.targetText}</div>
                </div>
                <span className="text-[10px] text-slate-400 shrink-0">
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
