import type { ErrorTag, TrainStep } from '../content/types';

export type WagonKind = 'verb' | 'end' | 'link' | 'subverb' | 'plain';
export interface Wagon { text: string; kind: WagonKind }

const MARKS: Record<string, WagonKind> = { '*': 'verb', '+': 'end', '&': 'link', '~': 'subverb' };

export function parseTrain(de: string): Wagon[] {
  return de.split('|').map((raw) => {
    const kind = MARKS[raw[0]!];
    return kind ? { text: raw.slice(1), kind } : { text: raw, kind: 'plain' };
  });
}

/** الجملة كنص عادي مع نقطة بالآخر */
export function trainText(de: string): string {
  const t = parseTrain(de).map((w) => w.text).join(' ');
  return /[?!.]$/.test(t) ? t : t + '.';
}

/** نص العربة قبل الترتيب: أول حرف صغير، حتى ما يكشف الحرف الكبير مين العربة الأولى */
export const tileText = (w: Wagon, index: number): string => (index === 0 ? w.text[0]!.toLowerCase() + w.text.slice(1) : w.text);
export const capitalize = (s: string): string => s[0]!.toUpperCase() + s.slice(1);

/** نجح، ومعه أحيانًا الترتيب المعتاد إذا ترتيب الطالب ممكن بس أقل استخدامًا */
export type TrainResult = { ok: true; usual?: string } | { ok: false; tag: ErrorTag; hint: string };

const SUBJECT = /^(ich|du|er|sie|es|wir|ihr|man)$/i;
const NOMINATIVE = /^(der|die|das|mein|meine|dieser|diese|dieses|ein|eine)( |$)/i;
const OBJECT = /^(mich|dich|sich|mir|dir|uns|euch|ihn|ihm)$/i;
/** كلمات ما بتفتح جملة لحالها، أو معناها بيتغيّر إذا فتحتها */
const NOT_FIRST = /^(nicht|sehr|noch|doch|schon)( |$)/i;

/**
 * الألماني ترتيبه مرن: «Einen Kaffee nehme ich» صحيحة كمان. فما منقول «غلط» إلا إذا انكسرت قاعدة واضحة:
 * الفاعل جنب الفعل، والضمير القصير جنبهن. منطبّق هالشي على الجمل البسيطة بس، بلا روابط وبلا فواصل.
 */
function possible(main: Wagon[], given: string[]): boolean {
  if (main[1]?.kind !== 'verb' || main.some((w) => w.kind === 'link' || w.kind === 'subverb' || /[,?]/.test(w.text))) return false;
  if (main.slice(2).some((w) => /^(und|als|das)$/i.test(w.text))) return false;
  const first = main[0]!.text;
  const second = main[2]?.text ?? '';
  const subject = SUBJECT.test(first) || (!SUBJECT.test(second) && NOMINATIVE.test(first)) ? first : second;
  const at = given.findIndex((g) => g.toLowerCase() === subject.toLowerCase());
  if ((at !== 0 && at !== 2) || NOT_FIRST.test(given[0]!) || /^(mich|dich|sich)$/i.test(given[0]!)) return false;
  const pronoun = given.findIndex((g) => OBJECT.test(g));
  return pronoun <= 0 || pronoun === (at === 0 ? 2 : 3);
}

/** يفحص ترتيب الطالب، وإذا غلط بيحدد نوع الغلط مش بس إنه غلط */
export function checkTrain(step: TrainStep, given: string[]): TrainResult {
  const variants = [step.de, ...(step.alt ?? [])].map(parseTrain);
  const same = (v: Wagon[]) => v.length === given.length && v.every((w, i) => w.text.toLowerCase() === given[i]!.toLowerCase());
  if (variants.some(same)) return { ok: true };

  const main = variants[0]!;
  const lower = given.map((g) => g.toLowerCase());
  const misplaced = (kind: WagonKind) => main
    .filter((w) => w.kind === kind)
    .some((w) => {
      const at = lower.indexOf(w.text.toLowerCase());
      return !variants.some((v) => v[at]?.kind === kind && v[at]!.text.toLowerCase() === w.text.toLowerCase());
    });

  if (misplaced('verb')) {
    const first = main[0]!.kind === 'verb';
    return { ok: false, tag: 'verb2', hint: first ? 'هاد سؤال أو طلب: الفعل بيقود القطار من العربة الأولى.' : 'الفعل مش بمكانه. بالجملة العادية مكانه العربة الثانية.' };
  }
  if (misplaced('subverb')) return { ok: false, tag: 'verbEnd', hint: 'بعد الرابط (weil, dass, damit …) الفعل بيروح لآخر جملته.' };
  if (misplaced('end')) return { ok: false, tag: 'verbEnd', hint: 'في قطعة من الفعل لازم تكون بآخر عربة.' };
  if (possible(main, given)) return { ok: true, usual: trainText(step.de) };
  return { ok: false, tag: 'order', hint: 'الفعل بمكانه، برافو. بس ترتيب الباقي بده تعديل.' };
}
