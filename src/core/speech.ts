import clipIds from '../content/audio-ids.json';
import { otherVoice, type VoiceId } from '../content/voices';
import { clipName } from './clips';

/**
 * الصوت: مقاطع جاهزة أول، وصوت الجهاز بس للنصوص اللي ما إلها مقطع (متل اسم الطالب).
 * ومعه تسجيل محلي وفحص كلام اختياري.
 */
const canPlay = typeof window !== 'undefined' && typeof Audio !== 'undefined';
const mainClips = new Set<string>(clipIds.main);
const otherClips = new Set<string>(clipIds.other);
const pieceIds = new Set<string>(clipIds.pieces);
let teacher: VoiceId = 'anna';
export const useVoice = (v: VoiceId): void => { teacher = v; };
/** مشهد إله شخصيات: كل واحد بصوته، مهما كان المعلّم المختار */
let cast: { npc: 'anna' | 'paul'; me: VoiceId } | null = null;
export const useCast = (c: typeof cast): void => { cast = c; };
/** المقطع بصوت المعلّم المختار، وكلام الشخص التاني بالصوت التاني */
export function clipUrl(text: string, as?: VoiceId): string | null {
  const id = clipName(text);
  const me = as ?? cast?.me ?? teacher;
  const who = otherClips.has(id) ? (as ? otherVoice(as) : cast?.npc ?? otherVoice(me)) : mainClips.has(id) ? me : null;
  return who && `audio/${who}/${id}.mp3`;
}
/** جملة مقطّعة: كل قطعة إلها مقطع، أو null إذا لازم يقولها صوت الجهاز */
export interface PiecePlan { url: string | null; say: string }
/** sample: نفس الجملة بالمثال الافتراضي، منعرف منها مين اللي عم يحكي */
export function planPieces(pieces: { key: string; say: string }[], sample: string): PiecePlan[] {
  const me = cast?.me ?? teacher;
  const who = otherClips.has(clipName(sample)) ? cast?.npc ?? otherVoice(me) : me;
  return pieces.map(({ key, say }) => {
    const id = key && clipName(key);
    return { say, url: id && pieceIds.has(id) ? `audio/${who}/${id}.mp3` : null };
  });
}
/** سبب آخر فشل للمقطع، للدعم */
export const clipError = (): string => (player?.error ? `${player.error.code}` : '');
/** ينزّل مقاطع مسبقًا لتشتغل بلا إنترنت. الـ service worker بيخزنها. بيرجّع كم مقطع نزل. */
export async function fetchClips(urls: string[], progress: (done: number) => void = () => {}, active: () => boolean = () => true): Promise<number> {
  if (!navigator.serviceWorker?.controller) return 0;
  const queue = [...new Set(urls)];
  let ok = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (queue.length && active()) {
      try { if ((await fetch(queue.shift()!)).ok) ok++; } catch { /* بلا شبكة */ }
      progress(ok);
    }
  }));
  return ok;
}
export const allClips = (): string[] => [...[...clipIds.main, ...clipIds.pieces].map((id) => `audio/${teacher}/${id}.mp3`), ...clipIds.other.map((id) => `audio/${otherVoice(teacher)}/${id}.mp3`)];

const canTts = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
export const canSpeak = canPlay || canTts;

/** أصوات Apple التجريبية: بتحكي ألماني بس بنبرة كرتونية ما بتنفع للتعلّم */
const NOVELTY = /^(eddy|flo|grandma|grandpa|oma|opa|reed|rocko|sandy|shelley)\b/i;

/** الأصوات الألمانية مرتبة: العادية أول، واللي على الجهاز قبل اللي بدها إنترنت */
export function germanVoices(all: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const score = (v: SpeechSynthesisVoice) => (NOVELTY.test(v.name) ? 0 : 4) + (v.localService ? 2 : 0) + (/de[-_]DE/i.test(v.lang) ? 1 : 0);
  return all.filter((v) => /^de\b|^de_|^deu/i.test(v.lang)).sort((x, y) => score(y) - score(x));
}

let voices: SpeechSynthesisVoice[] = [];
function loadVoices(): void {
  if (canTts) voices = germanVoices(speechSynthesis.getVoices());
}
if (canTts) {
  loadVoices();
  speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}
/** المتصفح بيدعم النطق بس ما في صوت ألماني على الجهاز */
export const missingGermanVoice = (): boolean => canTts && speechSynthesis.getVoices().length > 0 && voices.length === 0;
export const voiceCount = (): { all: number; german: number } => ({ all: canTts ? speechSynthesis.getVoices().length : 0, german: voices.length });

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
  endClip?.();
  if (canTts && (speechSynthesis.speaking || speechSynthesis.pending)) { speechSynthesis.cancel(); cancelledAt = performance.now(); }
}

export type SpeakOutcome = 'played' | 'stopped' | 'silent';

/** جزء من الثانية سكوت، بس لفتح الصوت بأول كبسة */
const SILENCE = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
/* عنصر صوت واحد لكل التطبيق: الآيفون بيسمح يشتغل لحاله بعد أول كبسة بس إذا ضل نفس العنصر */
const player = canPlay ? new Audio() : null;
let endClip: (() => void) | null = null;
if (player) {
  player.preload = 'auto';
  const unlock = () => {
    if (player.src) return;
    player.src = SILENCE;
    void player.play().catch(() => { /* الكبسة الجاية */ });
  };
  window.addEventListener('click', unlock, { once: true, capture: true });
}

/** شو عم ينحكى بهاللحظة: لتحريك تم الشخصية. question: الجملة سؤال. */
export interface ClipNow { url: string; npc: boolean; question: boolean; time: number; length: number }
let onAir: { url: string; npc: boolean; question: boolean } | null = null;
export const clipNow = (): ClipNow | null => (onAir && player && !player.paused ? { ...onAir, time: player.currentTime, length: player.duration || 0 } : null);

function playClip(url: string, rate: number, text = ''): Promise<SpeakOutcome> {
  const a = player!;
  return new Promise((resolve) => {
    let finished = false;
    const finish = (r: SpeakOutcome) => {
      if (finished) return;
      finished = true;
      window.clearTimeout(cap);
      a.onended = a.onerror = a.onplaying = null;
      onAir = null;
      if (endClip === stop) endClip = null;
      resolve(r);
    };
    const stop = () => { a.pause(); finish('stopped'); };
    let cap = window.setTimeout(() => finish('silent'), 8000);
    endClip = stop;
    a.onended = () => finish('played');
    a.onerror = () => finish('silent');
    a.onplaying = () => { onAir = { url, npc: otherClips.has(clipName(text)), question: text.trim().endsWith('?') }; window.clearTimeout(cap); cap = window.setTimeout(() => finish('played'), ((a.duration || 60) / rate) * 1000 + 3000); };
    a.src = url;
    a.preservesPitch = true;
    a.defaultPlaybackRate = rate;
    a.playbackRate = rate;
    /* NotAllowed: المتصفح بده كبسة أول، وهاد مش عطل */
    a.play().catch((e: DOMException) => finish(e.name === 'NotAllowedError' || e.name === 'AbortError' ? 'stopped' : 'silent'));
  });
}

interface SpeakOptions { rate?: number; voice?: number; /** نص بديل إله مقطع جاهز، إذا الجهاز ما قدر ينطق النص الأصلي */ fallback?: string; /** صوت محدد، لتجربته قبل اختياره */ as?: VoiceId; /** قطع الجملة إذا ما إلها مقطع كامل */ pieces?: PiecePlan[] }
/** الوعد بينتهي لما يخلص الصوت أو ينقطع. لازم play() تنادى بنفس الكبسة، فما في await قبلها. */
export async function speak(text: string, opts: SpeakOptions = {}): Promise<SpeakOutcome> {
  stopSpeaking();
  const run = current;
  const rate = opts.rate ?? 0.9;
  const url = canPlay ? clipUrl(text, opts.as) : null;
  if (url) {
    const r = await playClip(url, rate, text);
    if (r !== 'silent' || run !== current) return run === current ? r : 'stopped';
  }
  if (canPlay && opts.pieces?.some((x) => x.url)) {
    const r = await playPieces(opts.pieces, opts, run);
    if (r !== 'silent' || run !== current) return run === current ? r : 'stopped';
  }
  const spare = canPlay && opts.fallback ? clipUrl(opts.fallback) : null;
  let r: SpeakOutcome = 'silent';
  if (canTts && !(spare && wasSilent)) r = await deviceSpeak(text, opts);
  if (r === 'silent' && spare && run === current) r = await playClip(spare, rate);
  if (r === 'silent' && run === current) silent();
  return r;
}

/** قطعة ورا قطعة بصوت المعلّم. إذا في قطعة ما إلها مقطع (اسم نادر)، الجهاز بيقولها هي بس. */
async function playPieces(pieces: PiecePlan[], opts: SpeakOptions, run: number): Promise<SpeakOutcome> {
  let heard = false;
  for (const x of pieces) {
    const r = x.url ? await playClip(x.url, opts.rate ?? 0.9) : canTts ? await deviceSpeak(x.say, opts) : 'silent';
    if (run !== current || r === 'stopped') return 'stopped';
    if (x.url && r === 'silent') return 'silent';
    heard ||= r === 'played';
  }
  return heard ? 'played' : 'silent';
}

/** صوت الجهاز. voice: 0 للشخص التاني بالحوار، 1 لجواب الطالب. */
function deviceSpeak(text: string, opts: SpeakOptions): Promise<SpeakOutcome> {
  /* cancel() وبعدها speak() فورًا بيسكّت الصوت على بعض الموبايلات: منلغي بس إذا في صوت شغّال، ومنستنى لحظة بعد أي إلغاء */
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
      if (r === 'silent') wasSilent = true;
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
