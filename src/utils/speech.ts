export interface SpeechResult {
  supported: boolean;
  speaking: boolean;
  voiceName: string | null;
  voiceLang: string;
  error?: string;
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(
  text: string,
  lang: 'en-US' | 'km-KH' = 'en-US',
  options?: {
    rate?: number;
    soundEnabled?: boolean;
    onEnd?: () => void;
    onError?: (err: string) => void;
  }
): SpeechResult {
  const rate = options?.rate ?? 1.0;
  const soundEnabled = options?.soundEnabled ?? true;

  if (!soundEnabled) {
    return {
      supported: true,
      speaking: false,
      voiceName: null,
      voiceLang: lang,
      error: 'សំឡេងត្រូវបានបិទនៅក្នុងការកំណត់។',
    };
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    const msg = 'ឧបករណ៍ ឬកម្មវិធីរុករកនេះមិនគាំទ្រការអានសំឡេង (TTS) ទេ។';
    options?.onError?.(msg);
    return {
      supported: false,
      speaking: false,
      voiceName: null,
      voiceLang: lang,
      error: msg,
    };
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = Math.min(2, Math.max(0.5, rate));

    const voices = window.speechSynthesis.getVoices();
    const langPrefix = lang.split('-')[0].toLowerCase();
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ||
      null;

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    if (options?.onEnd) {
      utterance.onend = () => options.onEnd?.();
    }
    utterance.onerror = () => {
      options?.onError?.('មានបញ្ហាក្នុងការបន្លឺសំឡេង។');
    };

    window.speechSynthesis.speak(utterance);

    return {
      supported: true,
      speaking: true,
      voiceName: matchedVoice ? matchedVoice.name : 'Default System Voice',
      voiceLang: matchedVoice ? matchedVoice.lang : lang,
    };
  } catch {
    const msg = 'មិនអាចចាក់សំឡេងបានទេ។';
    options?.onError?.(msg);
    return {
      supported: false,
      speaking: false,
      voiceName: null,
      voiceLang: lang,
      error: msg,
    };
  }
}
