import type { Lang } from "./data";

/*
 * आवाज़ का मज़बूत रास्ता:
 * - बोलना (TTS): सही भाषा की voice चुनकर, वाक्य-वाक्य करके, user के tap पर unlock करके।
 *   कई फ़ोनों पर हिंदी voice न होने से पहले आवाज़ चुप रहती थी — इसलिए शिक्षक परिचय और
 *   सहायक की नमस्ते recorded audio से चलती है, और हर जवाब पर "सुनें" बटन भी है।
 * - सुनना (mic): केवल final परिणाम भेजा जाता है (पहले हर अधूरे शब्द पर भेजा जाता था)।
 */

let generation = 0;
let keepAlive: ReturnType<typeof setInterval> | null = null;

export function speechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function pickVoice(lang: Lang): SpeechSynthesisVoice | null {
  if (!speechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const want = lang === "hi" ? "hi" : "en";
  const norm = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace("_", "-");
  // केवल उसी भाषा की voice — दूसरी भाषा की voice हिंदी text पढ़े तो फ़ोन पर
  // आवाज़ या तो आती ही नहीं या समझ नहीं आती। न मिले तो engine खुद lang से चुने।
  return (
    voices.find((v) => norm(v) === (lang === "hi" ? "hi-in" : "en-in")) ??
    voices.find((v) => norm(v).startsWith(want)) ??
    null
  );
}

let speechUnlocked = false;
/* User के tap के अंदर बुलाएँ — इससे बाद की async आवाज़ भी चलती है */
export function unlockSpeech(): void {
  if (!speechSupported()) return;
  try {
    window.speechSynthesis.resume();
    window.speechSynthesis.getVoices();
    if (!speechUnlocked) {
      speechUnlocked = true;
      // खाली utterance से iOS/WebView का speech engine tap पर unlock होता है
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      window.speechSynthesis.speak(u);
    }
  } catch { /* ignore */ }
}

/* ---------- Recorded आवाज़ (एक ही साझा player) ----------
 * फ़ोन browser autoplay रोकता है: play() user के tap के अंदर ही बुलाना पड़ता है,
 * setTimeout/React render के बाद नहीं। इसलिए player module में रहता है — खोलने
 * वाले बटन के tap में ही playRecorded() चलता है, dialog बाद में खुलता है और
 * isRecordedPlaying()/events से स्थिति जान लेता है। */
let recordedEl: HTMLAudioElement | null = null;
let recordedSrc = "";
let recordedError = false;
type RecordedEvent = "start" | "end" | "error" | "pause";
const recordedListeners = new Set<(e: RecordedEvent) => void>();
function emitRecorded(e: RecordedEvent) {
  recordedListeners.forEach((cb) => { try { cb(e); } catch { /* ignore */ } });
}
export function onRecordedEvent(cb: (e: RecordedEvent) => void): () => void {
  recordedListeners.add(cb);
  return () => { recordedListeners.delete(cb); };
}
function recordedElement(): HTMLAudioElement {
  if (!recordedEl) {
    recordedEl = new Audio();
    recordedEl.preload = "auto";
    recordedEl.setAttribute("playsinline", "");
    recordedEl.style.display = "none";
    recordedEl.addEventListener("playing", () => { recordedError = false; emitRecorded("start"); });
    recordedEl.addEventListener("ended", () => emitRecorded("end"));
    recordedEl.addEventListener("pause", () => { if (!recordedEl?.ended) emitRecorded("pause"); });
    recordedEl.addEventListener("error", () => { recordedError = true; emitRecorded("error"); });
    document.body.appendChild(recordedEl);
  }
  recordedEl.muted = false;
  recordedEl.volume = 1;
  return recordedEl;
}
/* Tap के अंदर बुलाएँ — आवाज़ उसी क्षण शुरू होती है।
 * Static demo में recorded clip अलग file में रहती है (assets/media/…),
 * ताकि पहला page हल्का खुले; clip तभी download होती है जब आवाज़ माँगी जाए।
 * Loader का resolver उसे blob URL में बदलकर देता है। Data URI (artifact)
 * सीधे चलता है। */
let recordedToken = 0;
export function playRecorded(src: string): void {
  stopSpeech();
  const audio = recordedElement();
  recordedError = false;
  const token = ++recordedToken;
  const start = (url: string) => {
    if (token !== recordedToken) return;
    if (recordedSrc !== url) {
      recordedSrc = url;
      audio.src = url;
    } else if (audio.readyState > 0) {
      try { audio.currentTime = 0; } catch { /* ignore */ }
    }
    audio.load();
    const p = audio.play();
    if (p) p.catch(() => { recordedError = true; emitRecorded("error"); });
  };
  const resolve = (window as unknown as {
    __eduriseResolveMedia?: (s: string) => Promise<string>;
  }).__eduriseResolveMedia;
  if (resolve && src.startsWith("assets/media/")) {
    resolve(src).then(start).catch(() => {
      if (token === recordedToken) { recordedError = true; emitRecorded("error"); }
    });
  } else {
    start(src);
  }
}
export function stopRecorded(): void {
  if (recordedEl && !recordedEl.paused) recordedEl.pause();
}
export function pauseRecorded(): void { recordedEl?.pause(); }
export function resumeRecorded(): void {
  if (!recordedEl) return;
  recordedEl.muted = false;
  recordedEl.volume = 1;
  const p = recordedEl.play();
  if (p) p.catch(() => { recordedError = true; emitRecorded("error"); });
}
export function setRecordedMuted(muted: boolean): void {
  if (recordedEl) recordedEl.muted = muted;
}
export function isRecordedPlaying(): boolean {
  return Boolean(recordedEl && !recordedEl.paused && !recordedEl.ended);
}
export function recordedFailed(): boolean { return recordedError; }
export function recordedTime(): { currentTime: number; duration: number; ended: boolean } {
  return {
    currentTime: recordedEl?.currentTime ?? 0,
    duration: recordedEl?.duration ?? 0,
    ended: recordedEl?.ended ?? false,
  };
}

function cleanForSpeech(text: string, lang: Lang): string {
  return text
    .replace(/₹\s*/g, lang === "hi" ? "रुपये " : "rupees ")
    .replace(/[•·*#>_~`]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function stopSpeech(): void {
  generation++;
  if (keepAlive) { clearInterval(keepAlive); keepAlive = null; }
  if (speechSupported()) {
    try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  }
}

export function speakText(
  text: string,
  lang: Lang,
  opts: { onStart?: () => void; onEnd?: () => void; onError?: () => void } = {},
): boolean {
  if (!speechSupported()) { opts.onError?.(); return false; }
  const clean = cleanForSpeech(text, lang);
  if (!clean) return false;
  stopRecorded();
  stopSpeech();
  const gen = generation;
  const chunks = clean
    .split(/(?<=[।.!?])\s+/)
    .flatMap((s) => (s.length > 180 ? s.match(/.{1,180}(?:\s|$)/g) ?? [s] : [s]))
    .map((s) => s.trim())
    .filter(Boolean);
  // Voices देर से load होती हैं — खाली सूची पर थोड़ा इंतज़ार, फिर भी बोलें
  if (!window.speechSynthesis.getVoices().length) {
    let waited = false;
    const retry = () => {
      if (waited) return;
      waited = true;
      window.speechSynthesis.removeEventListener?.("voiceschanged", retry);
      speakText(text, lang, opts);
    };
    window.speechSynthesis.addEventListener?.("voiceschanged", retry);
    setTimeout(retry, 700);
    return true;
  }
  const voice = pickVoice(lang);
  let started = false;
  let finished = 0;
  // चुपचाप विफल न हो: आवाज़ शुरू ही न हो तो error बताएँ ताकि संदेश दिखे
  setTimeout(() => {
    if (gen === generation && !started && !window.speechSynthesis.speaking) {
      opts.onError?.();
    }
  }, 1800);
  const done = () => {
    if (gen !== generation) return;
    finished++;
    if (finished >= chunks.length) {
      if (keepAlive) { clearInterval(keepAlive); keepAlive = null; }
      opts.onEnd?.();
    }
  };
  try {
    window.speechSynthesis.resume();
    chunks.forEach((chunk) => {
      const u = new SpeechSynthesisUtterance(chunk);
      u.lang = lang === "hi" ? "hi-IN" : "en-IN";
      if (voice) u.voice = voice;
      u.rate = 0.97;
      u.pitch = 1;
      u.volume = 1;
      u.onstart = () => { if (!started && gen === generation) { started = true; opts.onStart?.(); } };
      u.onend = done;
      u.onerror = (e) => {
        if (e.error === "canceled" || e.error === "interrupted") return;
        if (!started) opts.onError?.();
        done();
      };
      window.speechSynthesis.speak(u);
    });
    // Chrome लंबे वाक्य बीच में रोक देता है — resume से चालू रखें
    keepAlive = setInterval(() => {
      if (gen !== generation || !speechSupported()) return;
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    }, 4000);
    return true;
  } catch {
    opts.onError?.();
    return false;
  }
}

/* ---------- Mic (speech recognition) ---------- */

interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: {
    resultIndex: number;
    results: ArrayLike<{ isFinal: boolean } & ArrayLike<{ transcript: string }>>;
  }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

export function recognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition ?? w.webkitSpeechRecognition);
}

export function listenOnce(
  lang: Lang,
  handlers: {
    onInterim: (text: string) => void;
    onFinal: (text: string) => void;
    onError: (code: string) => void;
    onEnd: () => void;
  },
): { stop: () => void } | null {
  const w = window as unknown as Record<string, unknown>;
  const Ctor = (w.SpeechRecognition ?? w.webkitSpeechRecognition) as
    | (new () => RecognitionLike)
    | undefined;
  if (!Ctor) return null;
  const recog = new Ctor();
  recog.lang = lang === "hi" ? "hi-IN" : "en-IN";
  recog.interimResults = true;
  recog.continuous = false;
  recog.maxAlternatives = 1;
  let sentFinal = false;
  let lastInterim = "";
  recog.onresult = (e) => {
    let interim = "";
    let final = "";
    for (let i = 0; i < e.results.length; i++) {
      const r = e.results[i];
      const text = r?.[0]?.transcript ?? "";
      if (r?.isFinal) final += text;
      else interim += text;
    }
    if (interim.trim()) { lastInterim = interim.trim(); handlers.onInterim(lastInterim); }
    if (final.trim() && !sentFinal) {
      sentFinal = true;
      handlers.onFinal(final.trim());
    }
  };
  recog.onerror = (e) => {
    if (e.error === "aborted") return;
    handlers.onError(e.error);
  };
  recog.onend = () => {
    // कुछ browser final नहीं देते — आख़िरी सुना हुआ ही भेज दें
    if (!sentFinal && lastInterim) {
      sentFinal = true;
      handlers.onFinal(lastInterim);
    }
    handlers.onEnd();
  };
  try {
    recog.start();
  } catch {
    return null;
  }
  return {
    stop: () => { try { recog.stop(); } catch { /* ignore */ } },
  };
}
