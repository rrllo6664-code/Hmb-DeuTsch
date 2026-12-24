import type { Turn, Word, YouTurn } from '../content/types';
import { defaultProfile, fillDe } from './text';

/** كلمات النص لحالها، بلا علامات القطار ولا الترقيم، ومعبّاة بالمثال الافتراضي */
export const tokens = (t: string): string[] =>
  fillDe(t, defaultProfile).normalize('NFC').toLowerCase().replace(/[|*+&~]/g, ' ').split(/[^a-zäöüß0-9]+/).filter(Boolean);

/** كل الأشكال اللي بيعرفها الطالب لما يتعلّم كلمة: الجمع، وتصريف الفعل */
export function formsOf(w: Pick<Word, 'de' | 'extra' | 'conj'>): string[] {
  const out = [...tokens(w.de.replace(/^(der|die|das) /, '')), ...tokens((w.extra ?? '').replace(/^die /, '')), ...(w.conj ?? [])];
  const verb = /^[a-zäöüß]+$/.test(w.de) && w.extra && /^(.*?)e?n$/.exec(w.de)?.[1];
  if (verb) out.push(verb + 'e');
  return out;
}
/** أجوبة الطالب بالحوار، ومنها أجوبة المفاجآت */
export const yourTurns = (dialog: Turn[]): YouTurn[] =>
  dialog.flatMap((t) => (t.kind === 'surprise' ? t.branches.flat() : [t])).filter((t): t is YouTurn => t.kind === 'you');
