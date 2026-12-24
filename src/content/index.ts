import { a1 } from './a1';
import { a2 } from './a2';
import { b1 } from './b1';
import { b2 } from './b2';
import { baseWords } from './base-words';
import { extraWords } from './extra-words';
import type { ErrorTag, Level, Phrase, Station, Word } from './types';

export const stations: Station[] = [...a1, ...a2, ...b1, ...b2];
const byId = new Map(stations.map((s) => [s.id, s]));
export const station = (id: string): Station | undefined => byId.get(id);
export const stationsOf = (level: Level): Station[] => stations.filter((s) => s.level === level);

/** معرّف ثابت من النص الألماني: بلا أداة، بلا علامات */
export function slug(de: string): string {
  return de
    .toLowerCase()
    .replace(/^(der|die|das)\s+/, '')
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const base = new Map(baseWords.map((w) => [w.id, w]));

function parseWord(entry: string): Word {
  if (entry.startsWith('@')) {
    const w = base.get(entry.slice(1));
    if (!w) throw new Error(`كلمة غير موجودة: ${entry}`);
    return w;
  }
  const [de, ar, extra] = entry.split('|');
  if (!de || !ar) throw new Error(`كلمة ناقصة: ${entry}`);
  return { id: slug(de), de, ar, ...(extra ? { extra } : {}) };
}

const extra = new Map(stations.map((s) => [s.id, (extraWords[s.id] ?? []).map(parseWord)]));
const extraIds = new Set([...extra.values()].flat().map((w) => w.id));
/* كلمة لزمت قبل محطتها بتنتقل للمحطة الأبكر، وما بتتكرر */
const wordsByStation = new Map(stations.map((s) => [s.id, [...extra.get(s.id)!, ...s.words.map(parseWord).filter((w) => !extraIds.has(w.id))]]));
export const wordsOf = (stationId: string): Word[] => wordsByStation.get(stationId) ?? [];
export const allWords: Word[] = [...wordsByStation.values()].flat();
export const wordById = new Map(allWords.map((w) => [w.id, w]));

export interface PhraseItem { id: string; station: Station; phrase: Phrase }
export const phrasesOf = (s: Station): PhraseItem[] =>
  s.phrases.map((phrase) => ({ id: `p-${s.id}-${slug(phrase[0])}`, station: s, phrase }));
export const allPhrases: PhraseItem[] = stations.flatMap(phrasesOf);
export const phraseById = new Map(allPhrases.map((p) => [p.id, p]));

export const ERROR_NAMES: Record<ErrorTag, { name: string; tip: string }> = {
  verb2: { name: 'مكان الفعل', tip: 'الفعل المصرّف بالعربة الثانية، حتى لو بلّشت بـ heute أو dann.' },
  verbEnd: { name: 'فعل آخر القطار', tip: 'مع muss, möchte, habe وبعد weil, dass في فعل لازم يروح لآخر عربة.' },
  sein: { name: 'فعل ناقص أو sein/haben', tip: 'ما في جملة ألمانية بلا فعل. Ich bin müde، مش Ich müde.' },
  article: { name: 'der, die, das', tip: 'احفظ الاسم مع أداته كأنهم كلمة وحدة.' },
  case: { name: 'den, dem', tip: 'المذكر كمفعول به: einen / den. وبعد mit, bei, aus: dem / der.' },
  order: { name: 'ترتيب الكلمات', tip: 'العادي: الوقت أول، وبعده المكان. Ich fahre morgen nach Berlin.' },
  register: { name: 'النبرة والأدب', tip: 'Ich hätte gern و Könnten Sie بيفتحوا الأبواب.' },
  sense: { name: 'معنى الجملة', tip: 'الجملة صحيحة، بس مش لهالموقف. احفظ الجمل مع موقفها.' },
  form: { name: 'صيغة الكلمة', tip: 'الصيغة الجاهزة أسهل من التركيب: احفظ الجملة كاملة.' },
};
