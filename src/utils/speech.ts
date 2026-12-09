import type { LanguageCode } from '../types.ts';

const LANG_LOCALES: Record<LanguageCode, string> = {
  es: 'es-ES',
  en: 'en-US',
  ru: 'ru-RU',
  fr: 'fr-FR',
  it: 'it-IT',
  ht: 'ht-HT',
  pt: 'pt-BR',
};

const FRIENDLY_VOICE_HINTS =
  /samantha|aria|jenny|google|paulina|monica|diego|jorge|amélie|amelie|alice|federica|milena|natural|neural/i;

let audioCtx: AudioContext | null = null;
const voiceCache: Partial<Record<LanguageCode, SpeechSynthesisVoice | null>> = {};

// Client-side audio cache for Gemini 3.8 TTS WAV clips (instant replays!)
const clientTtsCache = new Map<string, string>();
let activeAudioEl: HTMLAudioElement | null = null;
let activeFetchCtrl: AbortController | null = null;
let speechGenerationId = 0;

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    delete voiceCache.es;
    delete voiceCache.en;
    delete voiceCache.ru;
    delete voiceCache.fr;
    delete voiceCache.it;
    delete voiceCache.ht;
    delete voiceCache.pt;
  };
}

function getBrowserVoice(lang: LanguageCode): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  if (voiceCache[lang] !== undefined) return voiceCache[lang] ?? null;

  const voices = window.speechSynthesis.getVoices() || [];
  let matching = voices.filter((v) => v.lang.toLowerCase().startsWith(lang));
  if (matching.length === 0 && lang === 'ht') {
    matching = voices.filter((v) => v.lang.toLowerCase().startsWith('fr'));
  }

  const chosen =
    matching.find((v) => FRIENDLY_VOICE_HINTS.test(v.name)) ||
    matching.find((v) => v.localService) ||
    matching[0] ||
    voices[0] ||
    null;

  voiceCache[lang] = chosen;
  return chosen;
}

export function stopSpeaking(): void {
  speechGenerationId++;
  if (activeFetchCtrl) {
    activeFetchCtrl.abort();
    activeFetchCtrl = null;
  }
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function speakWithBrowserFallback(
  text: string,
  lang: LanguageCode,
  genId: number,
  timeoutMs = 9000
): Promise<void> {
  return new Promise((resolve) => {
    if (
      genId !== speechGenerationId ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      resolve();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voice = getBrowserVoice(lang);
    utter.lang = voice?.lang || (lang === 'ht' ? 'fr-FR' : LANG_LOCALES[lang]);
    if (voice) utter.voice = voice;
    // Lively, excited kid-friendly cadence if browser fallback is used
    utter.pitch = 1.18;
    utter.rate = 0.98;
    utter.volume = 1;

    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      resolve();
    };

    const timer = setTimeout(done, timeoutMs);
    utter.onend = done;
    utter.onerror = done;
    window.speechSynthesis.speak(utter);
  });
}

async function fetchGeminiTtsUrl(
  text: string,
  lang: LanguageCode,
  energy: 'excited' | 'cheer',
  signal: AbortSignal
): Promise<string | null> {
  const key = `${lang}|${energy}|${text}`;
  const cached = clientTtsCache.get(key);
  if (cached) return cached;

  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang, energy }),
      signal,
    });
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob || blob.size < 100) return null;
    const url = URL.createObjectURL(blob);
    if (clientTtsCache.size >= 80) {
      const firstKey = clientTtsCache.keys().next().value;
      if (firstKey) {
        const oldUrl = clientTtsCache.get(firstKey);
        if (oldUrl) URL.revokeObjectURL(oldUrl);
        clientTtsCache.delete(firstKey);
      }
    }
    clientTtsCache.set(key, url);
    return url;
  } catch {
    return null;
  }
}

function playAudioUrl(url: string, genId: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (genId !== speechGenerationId) {
      resolve(true);
      return;
    }
    const audio = new Audio(url);
    activeAudioEl = audio;
    audio.volume = 1;

    let done = false;
    const finish = (ok: boolean) => {
      if (done) return;
      done = true;
      if (activeAudioEl === audio) activeAudioEl = null;
      resolve(ok);
    };

    audio.onended = () => finish(true);
    audio.onerror = () => finish(false);
    audio.play().catch(() => finish(false));
  });
}

export function speak(
  text: string,
  lang: LanguageCode,
  energy: 'excited' | 'cheer' = 'excited'
): void {
  void speakAndWait(text, lang, 15000, energy);
}

export async function speakAndWait(
  text: string,
  lang: LanguageCode,
  timeoutMs = 15000,
  energy: 'excited' | 'cheer' = 'excited'
): Promise<void> {
  if (typeof window === 'undefined' || !text.trim()) return;
  stopSpeaking();
  const genId = speechGenerationId;
  const ctrl = new AbortController();
  activeFetchCtrl = ctrl;

  const audioUrl = await fetchGeminiTtsUrl(text, lang, energy, ctrl.signal);
  if (genId !== speechGenerationId) return;

  if (audioUrl) {
    const played = await playAudioUrl(audioUrl, genId);
    if (played || genId !== speechGenerationId) return;
  }

  // Graceful fallback to upbeat browser speech synthesis if AI TTS is offline or autoplay blocked
  await speakWithBrowserFallback(text, lang, genId, timeoutMs);
}

export function unlockAudio(): void {
  try {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    audioCtx = audioCtx || new AudioCtor();
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
  } catch {
    // Ignore audio context restriction
  }
}

function playTone(freq: number, duration: number, startOffset = 0, gainPeak = 0.22): void {
  try {
    unlockAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime + startOffset;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  } catch {
    // Ignore audio errors
  }
}

export function playRepBeep(repNumber: number): void {
  const baseFreq = 523.25 + Math.min(repNumber, 12) * 45;
  playTone(baseFreq, 0.14, 0, 0.24);
}

export function playSuccessFanfare(): void {
  playTone(523.25, 0.14, 0, 0.2);
  playTone(659.25, 0.14, 0.12, 0.2);
  playTone(783.99, 0.24, 0.24, 0.24);
}

export function playGentleRetry(): void {
  playTone(349.23, 0.16, 0, 0.16);
  playTone(311.13, 0.2, 0.15, 0.16);
}

export function playTimerEndChime(): void {
  playTone(659.25, 0.2, 0, 0.2);
  playTone(523.25, 0.3, 0.22, 0.2);
}

export const COUNT_WORDS: Record<LanguageCode, string[]> = {
  es: ['¡Uno!', '¡Dos!', '¡Tres!', '¡Cuatro!', '¡Cinco!', '¡Seis!', '¡Siete!', '¡Ocho!', '¡Nueve!', '¡Diez!', '¡Once!', '¡Doce!'],
  en: ['One!', 'Two!', 'Three!', 'Four!', 'Five!', 'Six!', 'Seven!', 'Eight!', 'Nine!', 'Ten!', 'Eleven!', 'Twelve!'],
  ru: ['Раз!', 'Два!', 'Три!', 'Четыре!', 'Пять!', 'Шесть!', 'Семь!', 'Восемь!', 'Девять!', 'Десять!', 'Одиннадцать!', 'Двенадцать!'],
  fr: ['Un !', 'Deux !', 'Trois !', 'Quatre !', 'Cinq !', 'Six !', 'Sept !', 'Huit !', 'Neuf !', 'Dix !', 'Onze !', 'Douze !'],
  it: ['Uno!', 'Due!', 'Tre!', 'Quattro!', 'Cinque!', 'Sei!', 'Sette!', 'Otto!', 'Nove!', 'Dieci!', 'Undici!', 'Dodici!'],
  ht: ['En!', 'De!', 'Twa!', 'Kat!', 'Senk!', 'Sis!', 'Sèt!', 'Uit!', 'Nèf!', 'Dis!', 'Onz!', 'Douz!'],
  pt: ['Um!', 'Dois!', 'Três!', 'Quatro!', 'Cinco!', 'Seis!', 'Sete!', 'Oito!', 'Nove!', 'Dez!', 'Onze!', 'Doze!'],
};

export function speakCount(repNumber: number, lang: LanguageCode): void {
  playRepBeep(repNumber);
  const words = COUNT_WORDS[lang] || COUNT_WORDS.en;
  speak(words[repNumber - 1] || String(repNumber), lang, 'cheer');
}

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[.,!?¡¿"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchesAcceptedAnswer(heard: string, accepted: string[]): boolean {
  const normHeard = normalizeText(heard);
  if (!normHeard) return false;
  const words = normHeard.split(' ');

  return accepted.some((raw) => {
    const normAcc = normalizeText(raw);
    if (!normAcc) return false;
    if (normAcc.length === 1) {
      return normHeard === normAcc || words.includes(normAcc);
    }
    return normHeard.includes(normAcc);
  });
}

interface SpeechRecognitionResultLike {
  isFinal?: boolean;
  length: number;
  [index: number]: { transcript: string } | undefined;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult:
    | ((ev: { resultIndex?: number; results: ArrayLike<SpeechRecognitionResultLike> }) => void)
    | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export interface ContinuousListenHandle {
  cancel: () => void;
}

/**
 * Keeps the microphone continuously open (auto-restarting seamlessly across browser pauses)
 * until the child/parent clicks an answer with the mouse/touch, says the answer, or cancels.
 */
export function startContinuousListening(
  lang: LanguageCode,
  callbacks: {
    onTranscript: (combinedText: string, displayText: string, isFinal: boolean) => void;
    onError: (code: string) => void;
    onEnd: () => void;
  },
  maxDurationMs = 600000
): ContinuousListenHandle {
  let activeRec: BrowserSpeechRecognition | null = null;
  let stopped = false;
  let restartTimer: number | null = null;

  const w = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  const RecCtor = w.SpeechRecognition || w.webkitSpeechRecognition;

  if (!RecCtor) {
    callbacks.onError('unsupported');
    callbacks.onEnd();
    return { cancel: () => {} };
  }

  const maxTimer = window.setTimeout(() => {
    if (stopped) return;
    stopped = true;
    try {
      activeRec?.stop();
    } catch {
      // ignore
    }
    callbacks.onEnd();
  }, maxDurationMs);

  const launch = () => {
    if (stopped) return;
    const rec = new RecCtor();
    activeRec = rec;
    rec.lang = lang === 'ht' ? 'fr-FR' : LANG_LOCALES[lang];
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 4;

    rec.onresult = (ev) => {
      if (stopped) return;
      const startIdx = ev.resultIndex ?? 0;
      for (let r = startIdx; r < ev.results.length; r++) {
        const res = ev.results[r];
        if (!res) continue;
        const alts: string[] = [];
        for (let i = 0; i < res.length; i++) {
          if (res[i]?.transcript) alts.push(res[i]!.transcript.trim());
        }
        if (alts.length > 0) {
          callbacks.onTranscript(alts.join(' | '), alts[0], Boolean(res.isFinal));
        }
      }
    };

    rec.onerror = (ev) => {
      if (stopped) return;
      const err = ev.error || 'error';
      // Only stop on fatal permission or missing mic errors; ignore no-speech / aborted / network hiccups
      if (err === 'not-allowed' || err === 'service-not-allowed' || err === 'audio-capture') {
        stopped = true;
        window.clearTimeout(maxTimer);
        callbacks.onError(err);
        callbacks.onEnd();
      }
    };

    rec.onend = () => {
      if (stopped) return;
      // Seamlessly keep the microphone open until mouse click or matching answer
      restartTimer = window.setTimeout(() => {
        if (!stopped) launch();
      }, 120);
    };

    try {
      rec.start();
    } catch {
      if (!stopped) {
        restartTimer = window.setTimeout(() => {
          if (!stopped) launch();
        }, 300);
      }
    }
  };

  launch();

  return {
    cancel: () => {
      if (stopped) return;
      stopped = true;
      window.clearTimeout(maxTimer);
      if (restartTimer !== null) {
        window.clearTimeout(restartTimer);
        restartTimer = null;
      }
      try {
        activeRec?.abort();
      } catch {
        // ignore
      }
      activeRec = null;
    },
  };
}
