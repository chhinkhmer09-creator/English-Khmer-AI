import React, { useState } from 'react';
import { UserProgress } from '../data/db';
import { LessonLevel } from '../data/mockData';
import { Bot, Send, AlertCircle, RefreshCw, User, WifiOff, Trash2 } from 'lucide-react';

interface AiTeacherViewProps {
  progress: UserProgress;
  isOnline: boolean;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

const INITIAL_MESSAGE: Message = {
  role: 'model',
  text: 'សួស្តី! ខ្ញុំជាគ្រូ AI ផ្ទាល់ខ្លួនរបស់អ្នក (Kru AI)។ តើអ្នកចង់ឱ្យខ្ញុំជួយពន្យល់មេរៀន វេយ្យាករណ៍ ឬកែប្រយោគអង់គ្លេសមួយណាដែរ?',
};

export const AiTeacherView: React.FC<AiTeacherViewProps> = ({ isOnline }) => {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [inputMessage, setInputMessage] = useState('');
  const [learnerLevel, setLearnerLevel] = useState<LessonLevel>('Beginner');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastFailedPrompt, setLastFailedPrompt] = useState('');

  const presetPrompts = [
    'ពន្យល់ពីរបៀបប្រើ Present Simple Tense ជាភាសាខ្មែរ',
    'ផ្តល់ឧទាហរណ៍ការសន្ទនាពេលបញ្ជាទិញកាហ្វេ',
    'តើ "Make" និង "Do" ខុសគ្នាយ៉ាងដូចម្តេច?',
    'កែប្រយោគនេះឱ្យត្រូវ៖ "She go to school yesterday"',
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? inputMessage).trim();
    if (!text) {
      setErrorMsg('សូមវាយសំណួរជាមុនសិន។');
      return;
    }
    if (text.length > 2000) {
      setErrorMsg('សារវែងពេក (អតិបរមា ២០០០ តួអក្សរ)។');
      return;
    }
    if (!isOnline) {
      setErrorMsg('គ្រូ AI ត្រូវការការតភ្ជាប់អ៊ីនធឺណិត។ សូមពិនិត្យអ៊ីនធឺណិត ឬប្រើមេរៀនក្រៅបណ្តាញ។');
      return;
    }

    const previousHistory = messages;
    const newMessages: Message[] = [...messages, { role: 'user', text }];
    setMessages(newMessages);
    if (!textToSend) setInputMessage('');
    setLoading(true);
    setErrorMsg('');
    setLastFailedPrompt('');

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          history: previousHistory,
          learnerLevel,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'មិនអាចទទួលចម្លើយពីគ្រូ AI បានទេ។');
      }

      setMessages([...newMessages, { role: 'model', text: data.reply }]);
    } catch (err: any) {
      const msg =
        err?.name === 'AbortError'
          ? 'សំណើអស់ពេលរង់ចាំ (Timeout)។ សូមព្យាយាមម្តងទៀត។'
          : err?.message || 'មានបញ្ហាបណ្តាញអ៊ីនធឺណិត។';
      setErrorMsg(msg);
      setLastFailedPrompt(text);
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] pb-20">
      {/* Top Level Selector & Header */}
      <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 mb-3 flex items-center justify-between shrink-0 gap-2">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
            <Bot size={20} />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-xs font-bold text-slate-900">គ្រូ AI អង់គ្លេស-ខ្មែរ</h2>
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${isOnline ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                {isOnline ? 'អនឡាញ' : 'ក្រៅបណ្តាញ'}
              </span>
            </div>
            <p className="text-[10px] text-slate-500">ពន្យល់ជាភាសាខ្មែរតាមកម្រិត</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <select
            value={learnerLevel}
            onChange={(e) => setLearnerLevel(e.target.value as LessonLevel)}
            className="bg-slate-50 border border-slate-200 text-[11px] font-semibold text-slate-700 rounded-xl px-2 py-1.5 focus:outline-none focus:border-indigo-500"
            aria-label="កម្រិតអ្នកសិក្សា"
          >
            <option value="Beginner">Beginner</option>
            <option value="Elementary">Elementary</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Upper Intermediate">Upper Int.</option>
            <option value="Advanced">Advanced</option>
          </select>
          <button
            onClick={() => {
              setMessages([INITIAL_MESSAGE]);
              setErrorMsg('');
              setLastFailedPrompt('');
            }}
            className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
            aria-label="សម្អាតការជជែក"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {!isOnline && (
        <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-xl text-xs text-amber-800 flex items-center gap-2 mb-2 shrink-0">
          <WifiOff size={16} className="text-amber-600 shrink-0" />
          <span>គ្រូ AI ជាមុខងារអនឡាញ។ សូមភ្ជាប់អ៊ីនធឺណិតដើម្បីជជែកជាមួយគ្រូ AI។</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 p-2.5 rounded-xl text-xs text-red-800 flex items-center justify-between gap-2 mb-2 shrink-0">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} className="text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          {lastFailedPrompt && isOnline && (
            <button
              onClick={() => handleSendMessage(lastFailedPrompt)}
              className="px-2.5 py-1 bg-white border border-red-200 text-red-700 font-bold rounded-lg shrink-0"
            >
              សាកម្តងទៀត
            </button>
          )}
        </div>
      )}

      {/* Chat Messages Container */}
      <div className="flex-1 overflow-y-auto space-y-3 p-1">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-2.5 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div className={`p-2 rounded-xl shrink-0 ${m.role === 'user' ? 'bg-blue-700 text-white' : 'bg-indigo-600 text-white'}`}>
              {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div
              className={`p-3.5 rounded-2xl text-xs leading-relaxed max-w-[82%] shadow-sm whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-blue-700 text-white rounded-tr-none'
                  : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-slate-500 text-xs p-2">
            <RefreshCw size={14} className="animate-spin text-indigo-600" />
            <span>គ្រូ AI កំពុងរៀបចំចម្លើយពន្យល់...</span>
          </div>
        )}
      </div>

      {/* Preset Prompt Chips */}
      <div className="flex overflow-x-auto gap-1.5 py-2 no-scrollbar shrink-0">
        {presetPrompts.map((prompt, i) => (
          <button
            key={i}
            disabled={loading}
            onClick={() => handleSendMessage(prompt)}
            className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-50 text-indigo-700 border border-indigo-200 rounded-xl text-[11px] font-medium whitespace-nowrap transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-2 shrink-0 mt-1">
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !loading && handleSendMessage()}
          placeholder={isOnline ? 'សួរអ្វីមួយជាមួយគ្រូ AI...' : 'ត្រូវការអ៊ីនធឺណិតដើម្បីជជែក...'}
          className="flex-1 px-3 py-2 text-xs focus:outline-none bg-transparent"
        />
        <button
          onClick={() => handleSendMessage()}
          disabled={loading || !inputMessage.trim()}
          aria-label="ផ្ញើសារទៅគ្រូ AI"
          className="p-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-xl transition-colors shadow-sm"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
};
