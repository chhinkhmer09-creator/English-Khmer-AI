import React, { useState, useRef, useEffect } from 'react';
import { LISTENING_PASSAGES, PRONUNCIATION_PHRASES } from '../data/mockData';
import { UserProgress } from '../data/db';
import { speakText, stopSpeaking } from '../utils/speech';
import { Volume2, Square, Mic, Play, Eye, EyeOff, AlertCircle, Headphones, Info } from 'lucide-react';

interface ListenSpeakPanelProps {
  progress: UserProgress;
}

export const ListenSpeakPanel: React.FC<ListenSpeakPanelProps> = ({ progress }) => {
  const [playbackRate, setPlaybackRate] = useState<number>(progress.settings.speechRate || 1.0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [showTranscriptMap, setShowTranscriptMap] = useState<Record<string, boolean>>({ lp1: true });
  const [showKhmerMap, setShowKhmerMap] = useState<Record<string, boolean>>({ lp1: true });
  const [voiceStatus, setVoiceStatus] = useState<string>('');

  // Pronunciation practice state
  const [selectedPhraseId, setSelectedPhraseId] = useState<string>(PRONUNCIATION_PHRASES[0].id);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recognizedText, setRecognizedText] = useState<string>('');
  const [micError, setMicError] = useState<string>('');
  const [micInfo, setMicInfo] = useState<string>('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
      if (recordedAudioUrl) {
        URL.revokeObjectURL(recordedAudioUrl);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [recordedAudioUrl]);

  const selectedPhrase = PRONUNCIATION_PHRASES.find((p) => p.id === selectedPhraseId) || PRONUNCIATION_PHRASES[0];

  const handlePlayPassage = (id: string, text: string) => {
    if (playingId === id) {
      stopSpeaking();
      setPlayingId(null);
      return;
    }
    setPlayingId(id);
    const res = speakText(text, 'en-US', {
      rate: playbackRate,
      soundEnabled: progress.settings.soundEnabled,
      onEnd: () => setPlayingId(null),
      onError: (err) => {
        setPlayingId(null);
        setVoiceStatus(err);
      },
    });
    if (res.error) {
      setPlayingId(null);
      setVoiceStatus(res.error);
    } else if (res.voiceName) {
      setVoiceStatus(`សំឡេង៖ ${res.voiceName} (${res.voiceLang}) • ល្បឿន ${playbackRate}x`);
    }
  };

  const handleStartRecording = async () => {
    setMicError('');
    setMicInfo('');
    setRecognizedText('');

    if (recordedAudioUrl) {
      URL.revokeObjectURL(recordedAudioUrl);
      setRecordedAudioUrl(null);
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('ឧបករណ៍ ឬកម្មវិធីរុករកនេះមិនគាំទ្រការថតសំឡេងតាមមីក្រូហ្វូនទេ។');
      return;
    }

    try {
      // Request microphone permission ONLY when user explicitly starts a speaking exercise
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      if (typeof MediaRecorder !== 'undefined') {
        const recorder = new MediaRecorder(stream);
        audioChunksRef.current = [];
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) audioChunksRef.current.push(e.data);
        };
        recorder.onstop = () => {
          const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
          const url = URL.createObjectURL(blob);
          setRecordedAudioUrl(url);
          stream.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        };
        mediaRecorderRef.current = recorder;
        recorder.start();
      }

      // Optional browser SpeechRecognition (only if supported)
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        try {
          const recognition = new SpeechRecognition();
          recognition.lang = 'en-US';
          recognition.interimResults = false;
          recognition.onresult = (event: any) => {
            const transcript = event.results?.[0]?.[0]?.transcript || '';
            setRecognizedText(transcript);
          };
          recognition.onerror = () => {
            setMicInfo('ឧបករណ៍បានថតសំឡេងរបស់អ្នក ប៉ុន្តែសេវាបម្លែងសំឡេងជាអក្សរ (STT) មិនដំណើរការក្រៅបណ្តាញ ឬលើឧបករណ៍នេះទេ។');
          };
          recognitionRef.current = recognition;
          recognition.start();
        } catch {
          setMicInfo('កំពុងថតសំឡេងសម្រាប់ស្តាប់ឡើងវិញ។');
        }
      } else {
        setMicInfo('បានថតសំឡេងសម្រាប់ស្តាប់ឡើងវិញ (កម្មវិធីរុករកមិនគាំទ្រ Speech-to-Text ទេ)។');
      }

      setIsRecording(true);
    } catch (err: any) {
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setMicError('សិទ្ធិមីក្រូហ្វូនត្រូវបានបដិសេធ។ សូមបើកសិទ្ធិមីក្រូហ្វូនក្នុងការកំណត់កម្មវិធីរុករក ឬ Android ដើម្បីហាត់និយាយ។');
      } else {
        setMicError('មិនអាចបើកមីក្រូហ្វូនបានទេ។ សូមពិនិត្យឧបករណ៍របស់អ្នក។');
      }
      setIsRecording(false);
    }
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="space-y-5">
      {/* Listening Speed Controls */}
      <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <Headphones size={16} className="text-blue-700" /> ល្បឿនអានសំឡេង (Playback Speed)
          </span>
          <div className="flex gap-1.5">
            {[0.75, 1.0, 1.25].map((speed) => (
              <button
                key={speed}
                onClick={() => setPlaybackRate(speed)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  playbackRate === speed
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>
        {voiceStatus && <div className="text-[11px] text-blue-700">{voiceStatus}</div>}
      </div>

      {/* Listening Passages */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-700">១. ការហាត់ស្តាប់ (Listening Practice)</h3>
        {LISTENING_PASSAGES.map((passage) => {
          const isPlaying = playingId === passage.id;
          const showTranscript = showTranscriptMap[passage.id] ?? false;
          const showKm = showKhmerMap[passage.id] ?? false;

          return (
            <div key={passage.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                    {passage.level}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 mt-1">{passage.titleKm}</h4>
                  <p className="text-[11px] text-slate-500">{passage.titleEn}</p>
                </div>
                <button
                  onClick={() => handlePlayPassage(passage.id, passage.transcriptEn)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all ${
                    isPlaying ? 'bg-red-600 text-white' : 'bg-blue-700 text-white hover:bg-blue-800'
                  }`}
                >
                  {isPlaying ? <Square size={14} /> : <Play size={14} />}
                  <span>{isPlaying ? 'ឈប់' : 'ស្តាប់'}</span>
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() =>
                    setShowTranscriptMap((prev) => ({ ...prev, [passage.id]: !showTranscript }))
                  }
                  className="px-2.5 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-[11px] font-semibold flex items-center gap-1"
                >
                  {showTranscript ? <EyeOff size={13} /> : <Eye size={13} />}
                  <span>{showTranscript ? 'លាក់អត្ថបទ' : 'បង្ហាញអត្ថបទ'}</span>
                </button>
                <button
                  onClick={() => setShowKhmerMap((prev) => ({ ...prev, [passage.id]: !showKm }))}
                  className="px-2.5 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-[11px] font-semibold flex items-center gap-1"
                >
                  {showKm ? <EyeOff size={13} /> : <Eye size={13} />}
                  <span>{showKm ? 'លាក់ការបកប្រែ' : 'មើលការបកប្រែខ្មែរ'}</span>
                </button>
              </div>

              {showTranscript && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-800 leading-relaxed">
                  {passage.transcriptEn}
                </div>
              )}

              {showKm && (
                <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-100 text-xs text-blue-900 leading-relaxed">
                  {passage.translationKm}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pronunciation Practice */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3">
        <h3 className="text-xs font-bold text-slate-800">២. ការហាត់បញ្ចេញសំឡេង (Pronunciation Practice)</h3>

        <select
          value={selectedPhraseId}
          onChange={(e) => {
            setSelectedPhraseId(e.target.value);
            setRecognizedText('');
          }}
          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500"
          aria-label="ជ្រើសរើសឃ្លាសម្រាប់ហាត់និយាយ"
        >
          {PRONUNCIATION_PHRASES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.en}
            </option>
          ))}
        </select>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-slate-900">{selectedPhrase.en}</span>
            <button
              onClick={() => handlePlayPassage(`phrase_${selectedPhrase.id}`, selectedPhrase.en)}
              className="p-2 bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200"
              aria-label="ស្តាប់គំរូបញ្ចេញសំឡេង"
            >
              <Volume2 size={16} />
            </button>
          </div>
          <div className="text-[11px] text-slate-500 italic">{selectedPhrase.phonetic}</div>
          <div className="text-xs text-blue-800 font-medium">{selectedPhrase.km}</div>
        </div>

        <div className="flex gap-2">
          {!isRecording ? (
            <button
              onClick={handleStartRecording}
              className="flex-1 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm"
            >
              <Mic size={16} /> ចាប់ផ្តើមថតសំឡេង
            </button>
          ) : (
            <button
              onClick={handleStopRecording}
              className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 animate-pulse"
            >
              <Square size={16} /> បញ្ឈប់ការថត
            </button>
          )}
        </div>

        {micError && (
          <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-center gap-2">
            <AlertCircle size={16} className="text-red-600 shrink-0" />
            <span>{micError}</span>
          </div>
        )}

        {micInfo && !micError && (
          <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-xl text-[11px] text-blue-800">
            {micInfo}
          </div>
        )}

        {recordedAudioUrl && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
            <div className="text-xs font-bold text-emerald-800">ស្តាប់សំឡេងដែលអ្នកបានថត (Repeat Playback)៖</div>
            <audio controls src={recordedAudioUrl} className="w-full h-9" />
          </div>
        )}

        {recognizedText && (
          <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl space-y-1">
            <div className="text-[11px] font-bold text-indigo-800">អ្វីដែលកម្មវិធីរុករកបានស្តាប់ឮ (Speech-to-Text)៖</div>
            <div className="text-xs font-semibold text-slate-900">"{recognizedText}"</div>
          </div>
        )}

        <div className="flex items-start gap-2 text-[10px] text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
          <Info size={14} className="shrink-0 mt-0.5 text-slate-400" />
          <span>
            ចំណាំ៖ ការបម្លែងសំឡេងជាអក្សរពឹងផ្អែកលើសេវាកម្មរបស់កម្មវិធីរុករក (Online នៅលើ Chrome/Android) ហើយកម្មវិធីមិនផ្តល់ពិន្ទុភាពត្រឹមត្រូវនៃសូរសព្ទដោយស្មានឡើយ។ សូមស្តាប់សំឡេងរបស់អ្នកផ្ទៀងផ្ទាត់ជាមួយសំឡេងគំរូ។
          </span>
        </div>
      </div>
    </div>
  );
};
