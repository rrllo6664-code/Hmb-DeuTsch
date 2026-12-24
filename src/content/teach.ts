import { formsOf, tokens, yourTurns } from '../core/vocab';
import { extraWords } from './extra-words';
import { slug, stations, wordsOf } from './index';
import type { Station, Word } from './types';

/**
 * القاعدة: ما منطلب من الطالب يحكي كلمة ما تعلّمها.
 * لكل محطة منحسب الكلمات اللي رح يحتاجها بجملها وقطارها وحوارها، ولسا ما مرقت بمحطة قبلها.
 */

/** ضمائر وأدوات بتنفهم من الجمل نفسها */
const FREE = new Set(tokens('ich du er sie es wir ihr der die das den dem des ein eine einen einem einer und in sich'));

const spokenIn = (s: Station) => ({
  phrases: s.phrases.map((p) => p[0]),
  swap: s.swap.slots.map(([x]) => s.swap.frame[0].replace('{}', x)),
  /** ترتيب المحطة: القطار قبل الحوار */
  asked: [...s.train.map((t) => t.de), ...yourTurns(s.dialog).map((t) => t.ok[0]![0])],
});

export interface Lesson { words: Word[]; /** جمل بينطلب من الطالب يقولها وفيها كلمات ما انشرحت. لازم تكون فاضية. */ gaps: { text: string; missing: string[] }[] }

const lessons = new Map<string, Lesson>();
{
  const known = new Set(FREE);
  const pool: Word[] = [];
  const taught = new Set<string>();
  for (const s of stations) {
    const { phrases, swap, asked } = spokenIn(s);
    const always = new Set((extraWords[s.id] ?? []).map((x) => slug(x.split('|')[0]!)));
    const texts = [...phrases, ...swap, ...asked].map((t) => ` ${tokens(t).join(' ')} `);
    const order = texts.flatMap(tokens);
    const used = new Set(order);
    pool.unshift(...wordsOf(s.id));
    const forms = (w: Word) => formsOf(w).filter((x) => !FREE.has(x));
    const needed = pool.filter((w) => {
      if (taught.has(w.id)) return false;
      if (always.has(w.id)) return true;
      const parts = tokens(w.de).filter((x) => !FREE.has(x));
      return parts.length > 1 ? texts.some((t) => t.includes(` ${parts.join(' ')} `)) : forms(w).some((x) => used.has(x));
    });
    /* ترتيب أول ظهور للكلمة بالمحطة */
    const at = (w: Word) => {
      const parts = tokens(w.de);
      const f = new Set(forms(w));
      const i = texts.findIndex((t) => (parts.length > 1 && !/^(der|die|das|sich) /.test(w.de) ? t.includes(` ${parts.join(' ')} `) : tokens(t).some((x) => f.has(x))));
      return i < 0 ? texts.length : i;
    };
    const words = [...new Map(needed.map((w) => [w.id, w])).values()].sort((a, b) => at(a) - at(b));
    words.forEach((w) => { taught.add(w.id); formsOf(w).forEach((x) => known.add(x)); });
    /* الجمل وقطع التبديل بينشرحوا كاملين بصوتهن ومعناهن قبل ما ينطلبوا */
    [...phrases, ...swap].flatMap(tokens).forEach((x) => known.add(x));
    const gaps = asked.map((text) => ({ text, missing: [...new Set(tokens(text.replace(/\{\w+\}/g, ' ')))].filter((x) => !known.has(x)) })).filter((g) => g.missing.length);
    asked.flatMap(tokens).forEach((x) => known.add(x));
    lessons.set(s.id, { words, gaps });
  }
}
export const lessonOf = (stationId: string): Lesson => lessons.get(stationId) ?? { words: [], gaps: [] };
