import { describe, expect, it } from 'vitest';
import { findScenes } from '../src/core/find-scene';
import { INTERVALS, KEY, NEW_PER_DAY, Store, sanitize, type Backend } from '../src/core/store';
import { defaultProfile, fillAr, fillDe, fold, similarity } from '../src/core/text';
import { germanVoices } from '../src/core/speech';
import { checkTrain, trainText } from '../src/core/train';

function memory(init: Record<string, string> = {}): Backend & { data: Record<string, string> } {
  const data = { ...init };
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; } };
}
let clock = new Date(2026, 2, 28, 12);
const now = () => clock;

describe('التكرار المتباعد', () => {
  it('الصح بيبعّد الموعد، والغلط بيرجّعه لليوم', () => {
    clock = new Date(2026, 2, 28, 12);
    const s = new Store(memory(), now);
    s.review('a', true);
    expect(s.state.srs.a).toEqual({ level: 1, due: '2026-03-29' });
    s.review('a', true);
    expect(s.state.srs.a!.due).toBe('2026-03-31');
    s.review('a', false);
    expect(s.state.srs.a).toEqual({ level: 0, due: '2026-03-28' });
    for (let i = 0; i < 20; i++) s.review('a', true);
    expect(s.state.srs.a!.level).toBe(INTERVALS.length - 1);
  });
  it('الجديد إله سقف يومي وبيتجدد بكرا', () => {
    clock = new Date(2026, 2, 28, 12);
    const s = new Store(memory(), now);
    const ids = Array.from({ length: 30 }, (_, i) => 'w' + i);
    expect(s.queue(ids, 50)).toHaveLength(NEW_PER_DAY);
    s.queue(ids, 50).forEach((id) => s.review(id, true));
    expect(s.queue(ids, 50)).toHaveLength(0);
    clock = new Date(2026, 2, 29, 12);
    expect(s.queue(ids, 50)).toHaveLength(NEW_PER_DAY * 2);
  });
  it('السلسلة بتكمل عبر تغيير الساعة الصيفي وبتنقطع بعد يوم فاضي', () => {
    clock = new Date(2026, 2, 28, 23, 50);
    const s = new Store(memory(), now);
    s.spoke();
    clock = new Date(2026, 2, 29, 0, 10);
    s.spoke();
    expect(s.streak()).toBe(2);
    clock = new Date(2026, 2, 30, 9);
    expect(s.streak()).toBe(2);
    clock = new Date(2026, 2, 31, 9);
    expect(s.streak()).toBe(0);
  });
});

describe('ترحيل البيانات القديمة', () => {
  it('نسخة v2: التكرار والسلسلة بيضلوا', () => {
    clock = new Date(2026, 2, 28, 12);
    const old = { version: 3, srs: { hund: { level: 4, due: '2026-04-01' } }, best: { rain: 12 }, daily: { date: '2026-03-28', count: 5 }, newToday: {}, streak: { count: 6, last: '2026-03-27' }, badges: { first: '2026-01-01' }, points: 90 };
    const b = memory({ 'hm-deutsch-v2': JSON.stringify(old) });
    const s = new Store(b, now);
    expect(s.state.srs.hund).toEqual({ level: 4, due: '2026-04-01' });
    expect(s.state.best.rain).toBe(12);
    expect(s.spokenToday()).toBe(5);
    expect(s.streak()).toBe(6);
    s.save();
    expect(b.data['hm-deutsch-v2']).toBe(JSON.stringify(old));
    expect(b.data[KEY]).toBeTruthy();
  });
  it('نسخة v1', () => {
    clock = new Date(2026, 2, 28, 12);
    const s = new Store(memory({ 'hm-deutsch-v1': JSON.stringify({ box: { katze: 2, ja: 0 } }) }), now);
    expect(s.state.srs).toEqual({ katze: { level: 2, due: '2026-03-31' } });
  });
  it('بيانات تالفة ما بتكسر التطبيق', () => {
    expect(new Store(memory({ [KEY]: '{oops' }), now).state.level).toBe('A1');
    for (const x of [null, 5, [], { srs: 5, errors: [1, null], profile: 'x', settings: { rate: 'zz' }, stations: { a: null } }]) expect(() => sanitize(x)).not.toThrow();
    expect(sanitize({ settings: { rate: 99 } }).settings.rate).toBe(1.1);
  });
  it('تصدير واستيراد، ورفض ملف غريب', () => {
    const a = new Store(memory(), now);
    a.review('hund', true);
    a.winScene('checkout', 'freeze', 'كنت عالصندوق');
    const b = new Store(memory(), now);
    b.importData(a.exportData());
    expect(b.state).toEqual(a.state);
    expect(() => b.importData('{"app":"other","data":{}}')).toThrow();
    expect(() => b.importData('hello')).toThrow();
  });
  it('تخزين ممنوع: التطبيق بيشتغل وبيعرف إنه ما عم يحفظ', () => {
    const s = new Store({ getItem: () => { throw new Error(); }, setItem: () => { throw new Error(); } }, now);
    s.review('a', true);
    expect(s.saved).toBe(false);
    expect(s.level('a')).toBe(1);
  });
});

describe('تصحيح القطار', () => {
  const step = { de: 'Heute|*möchte|ich|einen Kaffee|+trinken', ar: '', alt: ['Ich|*möchte|heute|einen Kaffee|+trinken'] };
  const check = (t: string) => checkTrain(step, t.split('|'));
  it('بيقبل كل ترتيب صحيح', () => {
    expect(check('Heute|möchte|ich|einen Kaffee|trinken').ok).toBe(true);
    expect(check('ich|möchte|Heute|einen Kaffee|trinken').ok).toBe(true);
  });
  it('ما بيغلّط ترتيب ممكن بالألماني، بس بيقول شو الأشيع', () => {
    const t = (de: string, g: string) => checkTrain({ de, ar: '' }, g.split('|'));
    expect(t('Ich|*nehme|einen Kaffee', 'einen Kaffee|nehme|ich')).toEqual({ ok: true, usual: 'Ich nehme einen Kaffee.' });
    expect(t('Seit gestern|*tut|mein Kopf|+weh', 'mein Kopf|tut|seit gestern|weh').ok).toBe(true);
    expect(t('Die Wohnung|*gefällt|uns', 'uns|gefällt|die Wohnung').ok).toBe(true);
    expect(t('Ich|*interessiere|mich|für diese Stelle', 'mich|interessiere|ich|für diese Stelle').ok).toBe(false);
    expect(t('Ich|*habe|mich|bei drei Firmen|+beworben', 'ich|habe|bei drei Firmen|mich|beworben').ok).toBe(false);
    expect(t('Dieser Vertrag|*ist|billiger|als|der andere', 'als|ist|billiger|dieser Vertrag|der andere').ok).toBe(false);
    expect(t('Ich|*rufe|an,|&weil|ich|krank|~bin', 'ich|rufe|an,|weil|krank|ich|bin').ok).toBe(false);
  });
  it('بيميّز نوع الغلط', () => {
    expect(check('Heute|ich|möchte|einen Kaffee|trinken')).toMatchObject({ tag: 'verb2' });
    expect(check('Heute|möchte|ich|trinken|einen Kaffee')).toMatchObject({ tag: 'verbEnd' });
    expect(check('einen Kaffee|möchte|Heute|ich|trinken')).toMatchObject({ tag: 'order' });
  });
  it('weil بترمي الفعل', () => {
    const w = { de: 'Ich|*rufe|an,|&weil|ich|krank|~bin', ar: '' };
    expect(checkTrain(w, ['Ich', 'rufe', 'an,', 'weil', 'ich', 'bin', 'krank'])).toMatchObject({ tag: 'verbEnd' });
    expect(checkTrain(w, ['ich', 'rufe', 'an,', 'weil', 'Ich', 'krank', 'bin']).ok).toBe(true);
    expect(trainText(w.de)).toBe('Ich rufe an, weil ich krank bin.');
  });
});

describe('النصوص', () => {
  it('fold', () => {
    expect(fold('Tschüß, bis  MORGEN!')).toBe('tschuess bis morgen');
    expect(fold('شُكرًا')).toBe('شكرا');
  });
  it('التشابه', () => {
    expect(similarity('Ich hätte gern zwei Brötchen.', 'ich hätte gern zwei brötchen')).toBe(1);
    expect(similarity('Ich hätte gern zwei Brötchen.', 'ich hätte zwei brötchen')).toBeGreaterThan(0.8);
    expect(similarity('Ich hätte gern zwei Brötchen.', 'guten tag')).toBe(0);
    expect(similarity('Ja', '')).toBe(0);
  });
  it('المهنة حسب الجنس', () => {
    expect(fillDe('als {job}', { ...defaultProfile, job: 'Koch', gender: 'f' })).toBe('als Köchin');
    expect(fillAr('{job} من {city}', defaultProfile)).toBe('طباخ من حمص');
  });
});

describe('البحث عن المشهد من قصة الطالب', () => {
  const first = (t: string, place?: string) => findScenes(t, place)[0]?.id;
  it('بيلاقي المشهد القريب', () => {
    expect(first('كنت بالصيدلية وسألتني عن الأدوية وما فهمت')).toBe('pharmacy-other-meds');
    expect(first('المفتش بالقطار طلب التذكرة وموبايلي طافي')).toBe('ticket-control');
    expect(first('معلمة ابني حكت معي بالروضة')).toBe('kita-door');
    expect(first('sie hat gefragt: Bon?')).toBe('checkout');
    expect(first('النادل قلب معي إنجليزي')).toBe('street-english');
  });
  it('بلا تطابق بيرجّع فاضي بدل ما يخترع', () => {
    expect(findScenes('زززز ققققق')).toEqual([]);
    expect(findScenes('')).toEqual([]);
  });
});

describe('اختيار الصوت', () => {
  const v = (name: string, lang: string, localService = true) => ({ name, lang, localService }) as SpeechSynthesisVoice;
  it('الألماني بس، والعادي قبل الكرتوني، والمحلي قبل الأونلاين', () => {
    const list = germanVoices([v('Samantha', 'en-US'), v('Eddy (German)', 'de-DE'), v('Google Deutsch', 'de-DE', false), v('Anna', 'de-DE'), v('German', 'de_DE')]);
    expect(list.map((x) => x.name)).toEqual(['Anna', 'German', 'Google Deutsch', 'Eddy (German)']);
  });
});
