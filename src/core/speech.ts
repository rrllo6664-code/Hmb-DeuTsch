/** الصوت: نطق من الجهاز، تسجيل محلي، وفحص كلام اختياري. كل شي بيشتغل حتى لو المتصفح ما بيدعمه. */

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

let voices: SpeechSynthesisVoice[] = [];
function loadVoices(): void {
  if (canSpeak) voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('de'));
}
if (canSpeak) {
  loadVoices();
  speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}
/** المتصفح بيدعم النطق بس ما في صوت ألماني على الجهاز */
export const missingGermanVoice = (): boolean => canSpeak && speechSynthesis.getVoices().length > 0 && voices.length === 0;

let current = 0;
export function stopSpeaking(): void {
  current++;
  if (canSpeak) speechSynthesis.cancel();
}

/** voice: 0 للشخص التاني بالحوار، 1 لجواب الطالب. الوعد بينتهي لما يخلص الصوت أو ينقطع. */
export function speak(text: string, opts: { rate?: number; voice?: number } = {}): Promise<void> {
  if (!canSpeak) return Promise.resolve();
  stopSpeaking();
  const run = current;
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text.replace(/…/g, ' ').replace(/[„“]/g, ''));
    u.lang = 'de-DE';
    u.rate = opts.rate ?? 0.9;
    const v = voices[(opts.voice ?? 0) % Math.max(1, voices.length)];
    if (v) u.voice = v;
    /* بعض المتصفحات ما بترسل onend: منحط حد أعلى تقديري */
    const cap = window.setTimeout(done, 2500 + text.length * 160);
    function done(): void { window.clearTimeout(cap); resolve(); }
    u.onend = done;
    u.onerror = done;
    if (run === current) speechSynthesis.speak(u); else done();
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
