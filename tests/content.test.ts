import { describe, expect, it } from 'vitest';
import { allPhrases, allWords, stations, stationsOf } from '../src/content';
import { appointments } from '../src/content/appointments';
import { baseWords } from '../src/content/base-words';
import { aboutMe, calls, placement, sounds } from '../src/content/extras';
import { PLACES, scenes } from '../src/content/scenes';
import { LEVELS } from '../src/content/types';
import { parseTrain } from '../src/core/train';
import { defaultProfile, fillAr, fillDe } from '../src/core/text';

const unique = (xs: string[]) => xs.filter((x, i) => xs.indexOf(x) !== i);
const ARABIC = /[\u0600-\u06FF]/;

describe('المحطات', () => {
  it('العدد الموعود بكل مستوى', () => {
    expect(LEVELS.map((l) => stationsOf(l).length)).toEqual([12, 6, 6, 6]);
  });
  it('كل المعرّفات فريدة', () => {
    expect(unique(stations.map((s) => s.id))).toEqual([]);
    expect(unique(allWords.map((w) => w.id))).toEqual([]);
    expect(unique(allPhrases.map((p) => p.id))).toEqual([]);
    expect(unique(scenes.map((s) => s.id))).toEqual([]);
  });
  it('كلمات النسخة القديمة كلها موجودة، وتقدّم المستخدمين ما بيضيع', () => {
    const ids = new Set(allWords.map((w) => w.id));
    expect(baseWords.length).toBe(89);
    expect(baseWords.filter((w) => !ids.has(w.id)).map((w) => w.id)).toEqual([]);
  });
  it('الأسماء معها أداة، والجمع كمان', () => {
    for (const w of allWords) {
      if (/^(der|die|das) /.test(w.de) && w.extra) expect(w.extra, w.de).toMatch(/^die /);
      expect(w.ar, w.de).toMatch(ARABIC);
    }
  });
  it('B1 وB2 معهم قراءة وكتابة وشرح ألماني', () => {
    for (const s of stations.filter((x) => x.level[0] === 'B')) {
      expect(s.read, s.id).toBeDefined();
      expect(s.write, s.id).toBeDefined();
      expect(s.rule.de, s.id).toBeTruthy();
      for (const q of s.read!.questions) expect(q.options[q.correct], q.q).toBeTruthy();
    }
  });
  it('كل حوار فيه مفاجأة ودور للطالب', () => {
    for (const s of stations) {
      expect(s.dialog.some((t) => t.kind === 'surprise'), s.id).toBe(true);
      expect(s.dialog.filter((t) => t.kind === 'you').length, s.id).toBeGreaterThanOrEqual(2);
      expect(s.swap.frame[0]).toContain('{}');
      expect(s.swap.frame[1]).toContain('{}');
    }
  });
});

describe('قطار الجملة', () => {
  /** يدمج كل جملة فرعية (& … ~) مع العربة اللي قبلها، ويرجّع مكان الفعل الرئيسي */
  function verbIndex(de: string): number {
    let i = 0;
    let inside = false;
    for (const w of parseTrain(de)) {
      if (w.kind === 'verb') return i;
      if (w.kind === 'link') inside = true;
      if (!inside) i++;
      if (w.kind === 'subverb') inside = false;
    }
    return -1;
  }
  const all = stations.flatMap((s) => s.train.flatMap((t) => [t.de, ...(t.alt ?? [])].map((de) => ({ id: s.id, de }))));

  it('الفعل الرئيسي بالعربة الثانية، أو الأولى بالسؤال، أو بعد desto', () => {
    for (const { id, de } of all) {
      const at = verbIndex(de);
      const desto = /desto/.test(de);
      expect(at, `${id}: ${de}`).toBe(de.endsWith('?') && de.startsWith('*') ? 0 : desto ? 2 : 1);
    }
  });
  it('الرابط إله فعل بآخر جملته', () => {
    for (const { id, de } of all) {
      const kinds = parseTrain(de).map((w) => w.kind);
      expect(kinds.filter((k) => k === 'link').length, `${id}: ${de}`).toBe(kinds.filter((k) => k === 'subverb').length);
    }
  });
  it('البدائل بنفس العربات تمامًا، وعربات الفعل ما بتتكرر', () => {
    for (const s of stations) for (const t of s.train) {
      const norm = (de: string) => parseTrain(de).map((w) => w.text.toLowerCase()).sort();
      const verbs = parseTrain(t.de).filter((w) => w.kind !== 'plain').map((w) => w.text.toLowerCase());
      for (const v of verbs) expect(norm(t.de).filter((x) => x === v).length, t.de).toBe(1);
      for (const a of t.alt ?? []) expect(norm(a), a).toEqual(norm(t.de));
    }
  });
});

describe('باقي المحتوى', () => {
  it('كل مشهد كامل ومكانه معروف', () => {
    const places = new Set<string>(PLACES.map((p) => p[0]));
    for (const s of scenes) {
      expect(places.has(s.place), s.id).toBe(true);
      expect(s.rounds.length, s.id).toBe(3);
      expect(s.replies.length, s.id).toBeGreaterThanOrEqual(2);
    }
    for (const p of places) expect(scenes.some((s) => s.place === p), p).toBe(true);
    for (const l of LEVELS) expect(scenes.some((s) => s.level === l), l).toBe(true);
  });
  it('الأسئلة إلها جواب صحيح موجود', () => {
    for (const q of [...placement, ...calls.flatMap((c) => c.questions)]) expect(q.options[q.correct]).toBeTruthy();
    expect(LEVELS.map((l) => placement.filter((p) => p.level === l).length)).toEqual([4, 4, 4, 4]);
  });
  it('ما بيضل أي {متغيّر} بلا تعبئة، ولا عربي داخل الألماني', () => {
    const de: string[] = []; const ar: string[] = [];
    const add = (p: readonly (string | undefined)[]) => { de.push(p[0]!); ar.push(p[1]!); if (p[2]) de.push(p[2]); };
    for (const s of stations) {
      s.phrases.forEach(add); s.swap.slots.forEach(add);
      s.train.forEach((t) => add([t.de, t.ar]));
      s.dialog.forEach((t) => {
        const turns = t.kind === 'surprise' ? t.branches.flat() : [t];
        turns.forEach((x) => { if (x.kind === 'npc') add(x.line); else { x.ok.forEach(add); de.push(x.no[0]); } });
      });
      if (s.write) add([s.write.model, s.write.modelAr]);
      if (s.read) add([s.read.de, s.read.ar]);
    }
    scenes.forEach((s) => { add(s.line); s.parts.forEach(add); s.replies.forEach(add); s.rounds.forEach((r) => { add(r.line); add(r.reply); }); });
    appointments.forEach((a) => { a.say.forEach(add); a.bring.forEach(add); a.hear.forEach((h) => { add(h.line); add(h.reply); }); });
    calls.forEach((c) => c.turns.forEach((t) => { add(t.line); add(t.reply); }));
    sounds.forEach((s) => s.words.forEach(add));
    aboutMe.forEach((x) => add([x.de, x.ar]));
    for (const t of de) { const f = fillDe(t, defaultProfile); expect(f, t).not.toMatch(/\{\w+\}/); expect(f, t).not.toMatch(ARABIC); }
    for (const t of ar) { expect(fillAr(t, defaultProfile), t).not.toMatch(/\{\w+\}/); expect(t).toMatch(ARABIC); }
  });
});
