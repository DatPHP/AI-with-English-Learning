const PREFERRED_JA_VOICES = [
  'Google 日本語',
  'Kyoko',
  'Otoya',
  'Haruka',
  'Nanami',
  'Keita',
  'Ichiro',
  'Ayumi',
  'Sayaka',
];

function selectJapaneseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const jaVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ja'));
  if (jaVoices.length === 0) return null;

  for (const name of PREFERRED_JA_VOICES) {
    const found = jaVoices.find((v) => v.name.includes(name));
    if (found) return found;
  }
  return jaVoices[0];
}

let activeAudio: HTMLAudioElement | null = null;

export function stopJapaneseSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  if (activeAudio) {
    activeAudio.pause();
    activeAudio = null;
  }
}

/**
 * Speak Japanese text with accurate ja-JP voice selection.
 * Supports normal (1.0x) and slow shadowing (0.75x) speed.
 * Falls back to /api/tts when no browser Japanese voice is installed.
 */
export async function speakJapanese(
  text: string,
  options: { rate?: number; onEnd?: () => void } = {}
): Promise<'browser' | 'elevenlabs' | 'none'> {
  if (!text || !text.trim()) return 'none';
  const rate = options.rate ?? 1.0;
  stopJapaneseSpeech();

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const voice = selectJapaneseVoice();
    if (voice || window.speechSynthesis.getVoices().length === 0) {
      return new Promise((resolve) => {
        const utterance = new SpeechSynthesisUtterance(text.trim());
        utterance.lang = 'ja-JP';
        utterance.rate = Math.max(0.5, Math.min(1.5, rate));
        utterance.pitch = 1.0;
        if (voice) utterance.voice = voice;
        utterance.onend = () => {
          options.onEnd?.();
        };
        utterance.onerror = () => {
          options.onEnd?.();
        };
        window.speechSynthesis.speak(utterance);
        resolve('browser');
      });
    }
  }

  // Fallback to server ElevenLabs multilingual TTS if available
  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text.trim() }),
    });
    if (!res.ok) return 'none';
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.playbackRate = Math.max(0.6, Math.min(1.4, rate));
    activeAudio = audio;
    audio.onended = () => {
      URL.revokeObjectURL(url);
      if (activeAudio === audio) activeAudio = null;
      options.onEnd?.();
    };
    await audio.play();
    return 'elevenlabs';
  } catch {
    options.onEnd?.();
    return 'none';
  }
}
