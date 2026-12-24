import { describe, expect, it } from 'vitest';
import ids from '../src/content/audio-ids.json';
import { stations } from '../src/content';
import { findName, nameKey, names } from '../src/content/names';
import { numberDe, piecesOf } from '../src/content/pieces';
import { allSpoken, spokenPieces } from '../src/content/spoken';
import { lessonOf } from '../src/content/teach';
import { clipName } from '../src/core/clips';
import { sanitize } from '../src/core/store';
import { defaultProfile } from '../src/core/text';

describe('ما منطلب كلمة ما انشرحت', () => {
  it.each(stations.map((s) => [s.level, s.id] as const))('%s %s', (_, id) => {
    expect(lessonOf(id).gaps).toEqual([]);
    expect(lessonOf(id).words.length).toBeGreaterThanOrEqual(5);
  });
  it('كل كلمة بتنشرح بمحطة وحدة، وفي معاني كفاية للأسئلة', () => {
    const all = stations.flatMap((s) => lessonOf(s.id).words.map((w) => w.id));
    expect(new Set(all).size).toBe(all.length);
    for (const s of stations) expect(new Set(lessonOf(s.id).words.map((w) => w.ar)).size).toBeGreaterThanOrEqual(4);
  });
});

describe('اسم الطالب بصوت المعلّم', () => {
  const have = new Set(ids.pieces);
  it('كل القطع إلها مقطع بالقائمة', () => {
    expect(spokenPieces().map((p) => clipName(p.key)).sort()).toEqual([...ids.pieces].sort());
  });
  it('طرق الكتابة المختلفة بتوصل لنفس الاسم، والمتشابه ما بيتخربط', () => {
    expect(findName('Hosam')).toEqual(findName('Hussam'));
    expect(findName('hussam alsabbagh')).toEqual([nameKey('Hussam'), nameKey('Alsabbagh')]);
    expect(findName('Samer')).not.toEqual(findName('Samar'));
    expect(findName('Hassan')).not.toEqual(findName('Hussein'));
    expect(findName('Xqz')).toBeNull();
    for (const n of names) expect(findName(n.latin)).toEqual([nameKey(n.latin)]);
  });
  it('كل جملة فيها اسم معروف ومدينة معروفة بتنقال كلها بصوت المعلّم', () => {
    const p = { ...defaultProfile, name: 'Hussam', city: 'Aleppo', town: 'Köln', months: 40 };
    for (const { text } of allSpoken().filter((x) => x.text.includes('{'))) for (const x of piecesOf(text, p)) expect(have.has(clipName(x.key)), `${text} ← ${x.say}`).toBe(true);
  });
  it('أكتر من 36 شهر: الرقم إله مقطع، ومكتوب بالكلمات للنطق', () => {
    expect([37, 60, 101, 120].map(numberDe)).toEqual(['siebenunddreißig', 'sechzig', 'hunderteins', 'hundertzwanzig']);
    for (const x of piecesOf('Seit {months} Monaten.', { ...defaultProfile, months: 60 })) expect(have.has(clipName(x.key)), x.say).toBe(true);
  });
  it('الاسم النادر: بس الاسم بلا مقطع', () => {
    expect(piecesOf('Ich heiße {name}.', { ...defaultProfile, name: 'Xqz' }).map((x) => x.key)).toEqual(['part:Ich heiße', '']);
  });
});

describe('ترقية بيانات الطلاب', () => {
  const old = { version: 4, stations: { hallo: { step: 3, done: '' }, arzt: { step: 0, done: '2026-12-01' } }, scenes: { checkout: { reason: 'freeze', note: '', won: '2026-12-01' } } };
  it('المحطة النص مخلّصة بترجع لأولها، والمخلّصة بتضل', () => {
    const s = sanitize(old);
    expect(s.stations.hallo!.step).toBe(0);
    expect(s.stations.arzt!.done).toBe('2026-12-01');
    expect(sanitize({ ...old, version: 5 }).stations.hallo!.step).toBe(3);
  });
  it('المشهد اللي انربح قبل بياخد نجمة', () => { expect(sanitize(old).scenes.checkout!.stars).toBe(1); });
});
