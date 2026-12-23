/** الصوت: نطق من الجهاز، تسجيل محلي، وفحص كلام اختياري. كل شي بيشتغل حتى لو المتصفح ما بيدعمه. */

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

/** أصوات Apple التجريبية: بتحكي ألماني بس بنبرة كرتونية ما بتنفع للتعلّم */
const NOVELTY = /^(eddy|flo|grandma|grandpa|oma|opa|reed|rocko|sandy|shelley)\b/i;

/** الأصوات الألمانية مرتبة: العادية أول، واللي على الجهاز قبل اللي بدها إنترنت */
export function germanVoices(all: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const score = (v: SpeechSynthesisVoice) => (NOVELTY.test(v.name) ? 0 : 4) + (v.localService ? 2 : 0) + (/de[-_]DE/i.test(v.lang) ? 1 : 0);
  return all.filter((v) => /^de\b|^de_|^deu/i.test(v.lang)).sort((x, y) => score(y) - score(x));
}

let voices: SpeechSynthesisVoice[] = [];
function loadVoices(): void {
  if (canSpeak) voices = germanVoices(speechSynthesis.getVoices());
}
if (canSpeak) {
  loadVoices();
  speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}
/** المتصفح بيدعم النطق بس ما في صوت ألماني على الجهاز */
export const missingGermanVoice = (): boolean => canSpeak && speechSynthesis.getVoices().length > 0 && voices.length === 0;
export const voiceCount = (): { all: number; german: number } => ({ all: canSpeak ? speechSynthesis.getVoices().length : 0, german: voices.length });

/** بينادى لما نطلب صوت والجهاز ما يبدا أبدًا */
let silent: () => void = () => {};
export function onSilent(fn: () => void): void { silent = fn; }

let current = 0;
/** آخر محاولة ما طلعت صوت: ما منخلي الطالب يستنى كتير بكل جملة */
let wasSilent = false;
let cancelledAt = -Infinity;
/** مرجع ثابت: بعض المتصفحات بترمي الجملة من الذاكرة قبل ما تنقال */
let live: SpeechSynthesisUtterance | null = null;
export function stopSpeaking(): void {
  current++;
  if (canSpeak && (speechSynthesis.speaking || speechSynthesis.pending)) { speechSynthesis.cancel(); cancelledAt = performance.now(); }
}

export type SpeakOutcome = 'played' | 'stopped' | 'silent';
/** voice: 0 للشخص التاني بالحوار، 1 لجواب الطالب. الوعد بينتهي لما يخلص الصوت أو ينقطع. */
export function speak(text: string, opts: { rate?: number; voice?: number } = {}): Promise<SpeakOutcome> {
  if (!canSpeak) return Promise.resolve('silent');
  /* cancel() وبعدها speak() فورًا بيسكّت الصوت على بعض الموبايلات: منلغي بس إذا في صوت شغّال، ومنستنى لحظة بعد أي إلغاء */
  stopSpeaking();
  const pause = 80 - (performance.now() - cancelledAt);
  const run = current;
  if (!voices.length) loadVoices();
  return new Promise((resolve) => {
    let started = false;
    let finished = false;
    const finish = (r: SpeakOutcome) => {
      if (finished) return;
      finished = true;
      window.clearTimeout(cap);
      resolve(r);
      if (r === 'silent') { wasSilent = true; silent(); }
    };
    /* بعض المتصفحات ما بترسل onend: منحط حد أعلى تقديري */
    let cap = window.setTimeout(() => finish(run !== current ? 'stopped' : 'silent'), wasSilent ? 1500 : 5000);
    const go = (withVoice: boolean) => {
      if (run !== current) { finish('stopped'); return; }
      const u = new SpeechSynthesisUtterance(text.replace(/…/g, ' ').replace(/[„“]/g, ''));
      live = u;
      u.lang = 'de-DE';
      u.rate = opts.rate ?? 0.9;
      u.volume = 1;
      const v = voices[(opts.voice ?? 0) % Math.max(1, voices.length)];
      if (v && withVoice) u.voice = v;
      u.onstart = () => {
        started = true;
        wasSilent = false;
        window.clearTimeout(cap);
        if (!finished) cap = window.setTimeout(() => finish('played'), 2500 + text.length * 200);
      };
      u.onend = () => { if (live === u) finish('played'); };
      u.onerror = (e) => {
        if (live !== u) return;
        if (run !== current || e.error === 'canceled' || e.error === 'interrupted') finish('stopped');
        /* الصوت المختار ما اشتغل: منجرّب مرة بصوت الجهاز الافتراضي */
        else if (withVoice && v && !started) go(false);
        else finish(started ? 'played' : 'silent');
      };
      /* Chrome أحيانًا بيضل موقّف بعد ما ترجع للتطبيق */
      if (speechSynthesis.paused) speechSynthesis.resume();
      speechSynthesis.speak(u);
    };
    if (pause > 0) window.setTimeout(() => go(true), pause); else go(true);
  });
}

/* ---------- التسجيل: بيضل بذاكرة الصفحة وبينمحى ---------- */
export const canRecord = typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia) && typeof MediaRecorder !== 'undefined';

export interface Recording { stop(): Promise<string> }
export async function record(): Promise<Recording> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const rec = new MediaRecorder(stream);
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  rec.start();
  return {
    stop: () => new Promise((resolve) => {
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        resolve(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })));
      };
      if (rec.state !== 'inactive') rec.stop();
    }),
  };
}

/* ---------- فحص الكلام: اختياري لأن بعض المتصفحات بتبعت الصوت لسيرفراتها ---------- */
interface RecognitionLike {
  lang: string; interimResults: boolean; maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; abort(): void;
}
type RecognitionCtor = new () => RecognitionLike;
const Recognition: RecognitionCtor | undefined = typeof window === 'undefined' ? undefined
  : (window as unknown as Record<string, RecognitionCtor | undefined>).SpeechRecognition
    ?? (window as unknown as Record<string, RecognitionCtor | undefined>).webkitSpeechRecognition;
export const canRecognize = Boolean(Recognition);

/** يرجّع النص المسموع، أو null إذا ما انسمع شي */
export function recognize(): { result: Promise<string | null>; abort(): void } {
  const r = new Recognition!();
  r.lang = 'de-DE';
  r.interimResults = false;
  r.maxAlternatives = 1;
  const result = new Promise<string | null>((resolve, reject) => {
    r.onresult = (e) => resolve(e.results[0]?.[0]?.transcript ?? null);
    r.onerror = (e) => (e.error === 'no-speech' || e.error === 'aborted' ? resolve(null) : reject(new Error(e.error)));
    r.onend = () => resolve(null);
  });
  r.start();
  return { result, abort: () => r.abort() };
}
