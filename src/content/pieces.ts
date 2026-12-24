import { jobs, homeCities } from './extras';
import { findName, nameKey, names } from './names';
import { defaultProfile, fillDe, type Profile } from '../core/text';

/** جملة فيها معلومات الطالب بتنقال قطع: «Ich heiße» وبعدها الاسم، بنفس صوت المعلّم */
export const TOWNS = ['Berlin', 'Hamburg', 'München', 'Köln', 'Frankfurt', 'Stuttgart', 'Düsseldorf', 'Leipzig', 'Dortmund', 'Essen', 'Bremen', 'Dresden', 'Hannover', 'Nürnberg', 'Duisburg', 'Bochum', 'Wuppertal', 'Bonn', 'Münster', 'Mannheim'];
export const MONTHS = Array.from({ length: 35 }, (_, i) => i + 2);

/** key: مفتاح المقطع. say: شو بيقول صوت الجهاز إذا ما في مقطع. */
export interface Piece { key: string; say: string }
/** مقطع قطعة للتوليد. open: بعدها كلام، فالنغمة ما بتنزل. */
export interface PieceClip { key: string; text: string; lang: 'de' | 'ar'; open: boolean }

const clean = (t: string) => t.replace(/^[\s.,!?]+|[\s.,]+$/g, '').replace(/\s+/g, ' ');
const values = new Set([...TOWNS, ...homeCities.map((c) => c[0]), ...jobs.flatMap((j) => [j[0], j[1]]), ...MONTHS.map(String)]);

export function piecesOf(template: string, p: Profile): Piece[] {
  return template.split(/(\{\w+\})/).flatMap((part): Piece[] => {
    if (part === '{name}') return findName(p.name)?.map((key) => ({ key, say: p.name })) ?? [{ key: '', say: p.name }];
    if (/^\{/.test(part)) {
      const v = fillDe(part, p);
      return [{ key: values.has(v) ? 'value:' + v : '', say: v }];
    }
    const t = clean(part);
    return /[a-zäöü]/i.test(t) ? [{ key: 'part:' + t, say: t }] : [];
  });
}

/** كل القطع اللي لازم يكون إلها مقطع */
export function pieceClips(templates: string[]): PieceClip[] {
  const out = new Map<string, PieceClip>();
  for (const t of templates) {
    const all = piecesOf(t, defaultProfile);
    all.forEach((x, i) => { if (x.key.startsWith('part:')) out.set(x.key, { key: x.key, text: x.say, lang: 'de', open: i < all.length - 1 }); });
  }
  for (const v of values) out.set('value:' + v, { key: 'value:' + v, text: v, lang: 'de', open: false });
  for (const n of names) out.set(nameKey(n.latin), { key: nameKey(n.latin), text: n.ar, lang: 'ar', open: false });
  return [...out.values()];
}
