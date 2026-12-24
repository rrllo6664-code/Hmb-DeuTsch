/** أنواع المحتوى. كل المحتوى بيانات صافية بلا أي منطق عرض. */

export type Level = 'A1' | 'A2' | 'B1' | 'B2';
export const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2'];

/** [ألماني واضح، عربي، متل ما بتنحكى بالشارع (اختياري)] */
export type Phrase = [de: string, ar: string, fast?: string];

/** أنواع الأخطاء اللي بيتابعها دفتر الأخطاء */
export type ErrorTag = 'verb2' | 'verbEnd' | 'sein' | 'article' | 'case' | 'order' | 'register' | 'sense' | 'form';

export type WrongAnswer = [de: string, why: string, tag: ErrorTag];

export interface NpcTurn { kind: 'npc'; line: Phrase }
export interface YouTurn { kind: 'you'; goal: string; ok: Phrase[]; no: WrongAnswer }
/** مفاجأة: واحد من الفروع بيطلع عشوائيًا كل مرة */
export interface SurpriseTurn { kind: 'surprise'; branches: [NpcTurn, YouTurn][] }
export type Turn = NpcTurn | YouTurn | SurpriseTurn;

/**
 * جملة القطار: العربات مفصولة بـ |
 *   *كلمة  = الفعل المصرّف (العربة الثانية)
 *   +كلمة  = تتمة الفعل بآخر الجملة
 *   &كلمة  = رابط بيرمي الفعل لآخر جملته (weil, dass, ...)
 *   ~كلمة  = فعل بآخر الجملة الفرعية
 * alt: ترتيب ثاني صحيح لنفس العربات.
 */
export interface TrainStep { de: string; ar: string; alt?: string[] }

export interface Rule {
  title: string;
  line: string;
  /** شو بيعمل العربي هون، وليش بنغلط */
  bridge: string;
  more: string;
  /** الشرح بالألماني لـ B1 وB2 */
  de?: string;
}

export interface Reading { title: string; de: string; ar: string; questions: { q: string; options: string[]; correct: number }[] }
export interface Writing { task: string; points: string[]; model: string; modelAr: string }

export interface Station {
  id: string;
  level: Level;
  name: string;
  nameDe: string;
  /** «بتقدر ...»: المقياس الحقيقي للتقدم */
  can: string;
  scene: string;
  phrases: Phrase[];
  swap: { frame: Phrase; slots: Phrase[] };
  dialog: Turn[];
  train: TrainStep[];
  rule: Rule;
  /** '@id' كلمة من base-words، أو 'ألماني|عربي|جمع أو صيغة er' */
  words: string[];
  street?: { formal: string; street: string; ar: string; note: string };
  mission: string;
  read?: Reading;
  write?: Writing;
}

export interface Word {
  id: string;
  de: string;
  ar: string;
  /** الجمع للاسم، أو صيغة er/sie للفعل */
  extra?: string;
  example?: string;
  exampleAr?: string;
  conj?: string[];
}

export type StuckReason = 'understand' | 'word' | 'freeze' | 'english';
export interface Scene {
  id: string;
  /** مشهد مرسوم: الديكور، والشخص اللي بيحكي معك */
  cast?: { set: 'pharmacy'; look: 'pharmacist'; voice: 'anna' | 'paul' };
  place: string;
  title: string;
  level: Level;
  /** قصة قصيرة بلسان الطالب */
  story: string;
  /** شو بيصير إذا الطالب قال Ja وهو مش فاهم */
  oops: string;
  /** كلمات عربية وألمانية بتساعد نلاقي المشهد من وصف الطالب */
  tags: string;
  line: Phrase;
  /** الجملة مفككة لقطع مفهومة */
  parts: Phrase[];
  /** الكلمة أو القطعة اللي بتفتح المعنى */
  key: string;
  replies: Phrase[];
  /** نفس الموقف بصيغ تانية، مع رد مناسب */
  rounds: { line: Phrase; reply: Phrase }[];
}

export interface Appointment {
  id: string;
  name: string;
  nameDe: string;
  icon: string;
  say: Phrase[];
  hear: { line: Phrase; reply: Phrase }[];
  bring: Phrase[];
  tip: string;
}

export interface PhoneCall {
  id: string;
  level: Level;
  title: string;
  who: string;
  setup: string;
  turns: { line: Phrase; goal: string; reply: Phrase }[];
  questions: { q: string; options: string[]; correct: number }[];
}

export interface SoundDrill {
  id: string;
  title: string;
  tip: string;
  mouth: string;
  pairs: [string, string][];
  words: Phrase[];
}

export interface PlacementItem { level: Level; say: string; ask: string; options: string[]; correct: number }

export interface Slang {
  term: string; meaning: string; tone: string; tier: 'friendly' | 'informal' | 'rude';
  kids?: false; example: string; exampleAr: string; note: string; standard?: string;
}

/* مساعدات كتابة */
export const n = (de: string, ar: string, fast?: string): NpcTurn => ({ kind: 'npc', line: fast ? [de, ar, fast] : [de, ar] });
export const y = (goal: string, ok: Phrase[], no: WrongAnswer): YouTurn => ({ kind: 'you', goal, ok, no });
export const s = (...branches: [NpcTurn, YouTurn][]): SurpriseTurn => ({ kind: 'surprise', branches });
