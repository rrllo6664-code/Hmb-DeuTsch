import { isVoice, type VoiceId } from '../content/voices';
import type { ErrorTag, Level, StuckReason } from '../content/types';
import { LEVELS } from '../content/types';
import { defaultProfile, type Profile } from './text';

export const KEY = 'hm-deutsch-v4';
const LEGACY_KEYS = ['hm-deutsch-v2', 'hm-deutsch-v1'];
/** 5: ترتيب خطوات المحطة تغيّر (الكلمات أول)، فالمحطة النص مخلّصة بترجع لأولها */
const VERSION = 5;

/** الفاصل بالأيام لكل مستوى */
export const INTERVALS = [0, 1, 3, 7, 14, 30, 60];
export const MAX_LEVEL = INTERVALS.length - 1;
export const SOLID = 3;
export const DAILY_GOAL = 20;
export const NEW_PER_DAY = 8;

export interface Card { level: number; due: string }
export interface ErrorEntry { tag: ErrorTag; wrong: string; right: string; date: string }
export interface SceneMemo { reason: StuckReason; note: string; won: string; /** أصعب درجة ربحها: 1 هادي، 2 عادي، 3 متل الحياة */ stars: number }
export interface Settings { theme: 'auto' | 'light' | 'dark'; rate: number; recognize: boolean; voice: VoiceId }

export interface State {
  version: number;
  srs: Record<string, Card>;
  stations: Record<string, { step: number; done: string }>;
  scenes: Record<string, SceneMemo>;
  missions: Record<string, string>;
  errors: ErrorEntry[];
  fixed: Partial<Record<ErrorTag, number>>;
  best: Record<string, number>;
  spoken: { date: string; count: number; total: number };
  fresh: { date: string; count: number };
  streak: { count: number; last: string };
  level: Level;
  placed: boolean;
  profile: Profile;
  profileSet: boolean;
  settings: Settings;
}

/* ---------- التواريخ (بتوقيت الجهاز) ---------- */
const pad = (x: number) => String(x).padStart(2, '0');
export const dayKey = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDay = (k: string) => { const [a, b, c] = k.split('-').map(Number); return new Date(a!, b! - 1, c!); };
export const addDays = (k: string, count: number): string => { const d = parseDay(k); d.setDate(d.getDate() + count); return dayKey(d); };
export const diffDays = (a: string, b: string): number => Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 86_400_000);
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export const freshState = (): State => ({
  version: VERSION, srs: {}, stations: {}, scenes: {}, missions: {}, errors: [], fixed: {}, best: {},
  spoken: { date: '', count: 0, total: 0 }, fresh: { date: '', count: 0 }, streak: { count: 0, last: '' },
  level: 'A1', placed: false, profile: { ...defaultProfile }, profileSet: false,
  settings: { theme: 'auto', rate: 0.9, recognize: false, voice: 'anna' },
});

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x);
const obj = (x: unknown): Obj => (isObj(x) ? x : {});
const num = (x: unknown, def = 0) => (Number.isFinite(Number(x)) && x !== null && x !== '' ? Number(x) : def);
const str = (x: unknown, max = 500) => (typeof x === 'string' ? x.slice(0, max) : '');
const day = (x: unknown) => (typeof x === 'string' && DAY.test(x) ? x : '');
const entries = (x: unknown) => Object.entries(obj(x)).filter(([k]) => k !== '__proto__');

const TAGS: ErrorTag[] = ['verb2', 'verbEnd', 'sein', 'article', 'case', 'order', 'register', 'sense', 'form'];
const REASON_KEYS: StuckReason[] = ['understand', 'word', 'freeze', 'english'];

/** يقبل أي شي (نسخة قديمة، ملف تالف) ويرجّع حالة سليمة دايمًا */
export function sanitize(raw: unknown): State {
  const f = freshState();
  if (!isObj(raw)) return f;
  for (const [id, e] of entries(raw.srs)) {
    const due = day(obj(e).due);
    if (due) f.srs[id] = { level: Math.max(0, Math.min(MAX_LEVEL, Math.round(num(obj(e).level)))), due };
  }
  for (const [id, v] of entries(raw.stations)) f.stations[id] = { step: num(raw.version) < VERSION ? 0 : Math.max(0, num(obj(v).step)), done: day(obj(v).done) };
  for (const [id, v] of entries(raw.scenes)) {
    const reason = REASON_KEYS.find((r) => r === obj(v).reason) ?? 'understand';
    f.scenes[id] = { reason, note: str(obj(v).note, 600), won: day(obj(v).won), stars: day(obj(v).won) ? Math.max(1, Math.min(3, Math.round(num(obj(v).stars, 1)))) : 0 };
  }
  for (const [id, v] of entries(raw.missions)) if (day(v)) f.missions[id] = day(v);
  if (Array.isArray(raw.errors)) {
    f.errors = raw.errors.filter(isObj)
      .map((e) => ({ tag: TAGS.find((t) => t === e.tag)!, wrong: str(e.wrong), right: str(e.right), date: day(e.date) }))
      .filter((e) => e.tag && e.right).slice(-100);
  }
  for (const t of TAGS) { const v = num(obj(raw.fixed)[t]); if (v) f.fixed[t] = v; }
  for (const [k, v] of entries(raw.best)) if (Number.isFinite(Number(v))) f.best[k] = Number(v);
  /* النسخ القديمة كانت تعد «نقاط» يومية باسم daily */
  const spoken = obj(raw.spoken ?? raw.daily);
  f.spoken = { date: day(spoken.date), count: num(spoken.count), total: num(spoken.total) };
  f.fresh = { date: day(obj(raw.fresh).date), count: num(obj(raw.fresh).count) };
  f.streak = { count: num(obj(raw.streak).count), last: day(obj(raw.streak).last) };
  f.level = LEVELS.find((l) => l === raw.level) ?? 'A1';
  f.placed = raw.placed === true;
  const p = obj(raw.profile);
  f.profile = {
    name: str(p.name, 40) || f.profile.name, gender: p.gender === 'f' ? 'f' : 'm',
    city: str(p.city, 40) || f.profile.city, town: str(p.town, 40) || f.profile.town,
    job: str(p.job, 40) || f.profile.job, months: Math.max(1, Math.min(600, num(p.months, 6))),
  };
  f.profileSet = raw.profileSet === true;
  const s = obj(raw.settings);
  f.settings = {
    theme: s.theme === 'light' || s.theme === 'dark' ? s.theme : 'auto',
    rate: Math.max(0.6, Math.min(1.1, num(s.rate, 0.9))), recognize: s.recognize === true, voice: isVoice(s.voice) ? s.voice : 'anna',
  };
  return f;
}

/** النسخة الأولى خالص: مستوى لكل كلمة بلا تاريخ */
function fromV1(old: unknown, today: string): State {
  const srs: Record<string, Card> = {};
  for (const [id, lvl] of entries(obj(old).box)) {
    const level = Math.max(0, Math.min(4, num(lvl)));
    if (level > 0) srs[id] = { level, due: addDays(today, INTERVALS[level]!) };
  }
  return sanitize({ srs, best: obj(old).best });
}

export interface Backend { getItem(k: string): string | null; setItem(k: string, v: string): void }

export class Store {
  state: State;
  /** false إذا المتصفح ما سمح بالحفظ (تصفح خفي مثلًا) */
  saved = true;

  constructor(private backend: Backend | null, private now: () => Date = () => new Date()) {
    this.state = this.load();
  }

  today = () => dayKey(this.now());

  private load(): State {
    try {
      const raw = this.backend?.getItem(KEY);
      if (raw) return sanitize(JSON.parse(raw));
      const v2 = this.backend?.getItem(LEGACY_KEYS[0]!);
      if (v2) return sanitize(JSON.parse(v2));
      const v1 = this.backend?.getItem(LEGACY_KEYS[1]!);
      if (v1) return fromV1(JSON.parse(v1), this.today());
    } catch { /* بيانات تالفة أو التخزين ممنوع */ }
    return freshState();
  }

  save(): void {
    try { this.backend?.setItem(KEY, JSON.stringify(this.state)); this.saved = this.backend !== null; } catch { this.saved = false; }
  }
  reset(): void { this.state = freshState(); this.save(); }

  exportData(): string {
    return JSON.stringify({ app: 'hm-deutsch', exported: this.now().toISOString(), data: this.state }, null, 2);
  }
  /** يرمي خطأ إذا الملف مش نسخة من التطبيق */
  importData(text: string): void {
    const o: unknown = JSON.parse(text);
    if (!isObj(o) || o.app !== 'hm-deutsch' || !isObj(o.data)) throw new Error('not a backup');
    this.state = sanitize(o.data);
    this.save();
  }

  /* ---------- التكرار المتباعد ---------- */
  level = (id: string) => this.state.srs[id]?.level ?? 0;
  known = (id: string) => id in this.state.srs;
  isDue = (id: string) => { const c = this.state.srs[id]; return Boolean(c) && c!.due <= this.today(); };

  review(id: string, ok: boolean): void {
    if (!this.known(id)) this.countNew();
    const level = ok ? Math.min(MAX_LEVEL, this.level(id) + 1) : 0;
    this.state.srs[id] = { level, due: addDays(this.today(), INTERVALS[level]!) };
    this.save();
  }

  private countNew(): void {
    const t = this.today();
    if (this.state.fresh.date !== t) this.state.fresh = { date: t, count: 0 };
    this.state.fresh.count++;
  }
  newLeft = () => Math.max(0, NEW_PER_DAY - (this.state.fresh.date === this.today() ? this.state.fresh.count : 0));

  /** المستحق اليوم: الأضعف أولًا، وبعده الجديد لحد السقف اليومي */
  queue(ids: string[], size: number): string[] {
    const due = ids.filter(this.isDue).sort((a, b) => this.level(a) - this.level(b));
    const fresh = ids.filter((id) => !this.known(id)).slice(0, this.newLeft());
    return [...due, ...fresh].slice(0, size);
  }

  /* ---------- الحكي والسلسلة ---------- */
  /** كل مرة الطالب بيحكي جملة بصوته */
  spoke(count = 1): void {
    const t = this.today();
    const s = this.state.spoken;
    if (s.date !== t) { s.date = t; s.count = 0; }
    s.count += count;
    s.total += count;
    const st = this.state.streak;
    if (st.last !== t) {
      st.count = st.last && diffDays(st.last, t) === 1 ? st.count + 1 : 1;
      st.last = t;
    }
    this.save();
  }
  spokenToday = () => (this.state.spoken.date === this.today() ? this.state.spoken.count : 0);
  streak = () => (this.state.streak.last && diffDays(this.state.streak.last, this.today()) <= 1 ? this.state.streak.count : 0);

  /* ---------- المحطات والمشاهد ---------- */
  stationStep = (id: string) => this.state.stations[id]?.step ?? 0;
  stationDone = (id: string) => Boolean(this.state.stations[id]?.done);
  setStep(id: string, step: number): void {
    const cur = this.state.stations[id] ?? { step: 0, done: '' };
    this.state.stations[id] = { ...cur, step };
    this.save();
  }
  finishStation(id: string): void {
    this.state.stations[id] = { step: 0, done: this.state.stations[id]?.done || this.today() };
    this.save();
  }
  winScene(id: string, reason: StuckReason, note: string, stars = 1): void {
    this.state.scenes[id] = { reason, note: note.slice(0, 600), won: this.today(), stars: Math.max(stars, this.state.scenes[id]?.stars ?? 0) };
    this.review('s-' + id, true);
  }

  /* ---------- دفتر الأخطاء ---------- */
  addError(tag: ErrorTag, wrong: string, right: string): void {
    this.state.errors.push({ tag, wrong, right, date: this.today() });
    this.state.errors = this.state.errors.slice(-100);
    this.save();
  }
  /** جاوب صح على تمرين من نفس النوع: منشيل أقدم خطأ من هالنوع */
  fixError(tag: ErrorTag): void {
    const at = this.state.errors.findIndex((e) => e.tag === tag);
    if (at >= 0) this.state.errors.splice(at, 1);
    this.state.fixed[tag] = (this.state.fixed[tag] ?? 0) + 1;
    this.save();
  }

  best(game: string, value: number): boolean {
    const cur = this.state.best[game];
    if (cur !== undefined && value <= cur) return false;
    this.state.best[game] = value;
    this.save();
    return true;
  }
}
