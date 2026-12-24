import { A, D, P, say, store, type View } from '../app';
import { allPhrases, ERROR_NAMES, phraseById, phrasesOf, stations, wordById, wordsOf } from '../content';
import { scenes } from '../content/scenes';
import type { ErrorTag, Phrase, TrainStep, WrongAnswer } from '../content/types';
import { LEVELS } from '../content/types';
import { pick } from '../core/text';
import { parseTrain } from '../core/train';
import { yourTurns } from '../core/vocab';
import { btn, de, el, link, set } from '../ui/dom';
import { head, speakTask, trainTask } from '../ui/parts';
import { nextStation } from './station';

const SESSION = 10;

/** كل شي ممكن يتراجع: مشاهد ربحها، وجمل وكلمات محطاته، وأي كلمة عنده تقدّم فيها من قبل */
export function reviewIds(): string[] {
  const done = stations.filter((s) => store.stationDone(s.id));
  const ids = [
    ...scenes.filter((s) => store.known('s-' + s.id)).map((s) => 's-' + s.id),
    ...done.flatMap((s) => [...phrasesOf(s).map((p) => p.id), ...wordsOf(s.id).map((w) => w.id)]),
    ...Object.keys(store.state.srs).filter((id) => wordById.has(id) || phraseById.has(id)),
  ];
  return [...new Set(ids)];
}
export const reviewCount = () => store.queue(reviewIds(), 99).length;

export const reviewView: View = (host) => {
  const queue = store.queue(reviewIds(), SESSION);
  const total = queue.length;
  let good = 0;
  let i = 0;
  const bar = el('div', { class: 'meter', role: 'progressbar', 'aria-label': 'تقدّم المراجعة', 'aria-valuemin': 0, 'aria-valuemax': total }, el('span', {}));
  const box = el('div', {});
  host.append(head('راجع بصوتك', 'شوف العربي واحكي الألماني قبل ما تكشف الجواب.'), bar, box);

  function summary(): void {
    const n = nextStation();
    const errors = store.state.errors.length;
    bar.hidden = true;
    set(box, el('div', { class: 'arrived' },
      el('h2', {}, total ? `رجّعت ${total}، وتذكّرت ${good}` : 'ما في شي للمراجعة هلق'),
      el('p', {}, total ? 'اللي نسيته بيرجعلك اليوم، واللي عرفته بيرجع بعد مدة أطول.' : 'المراجعة بتبلّش لما تخلص أول محطة أو تربح أول مشهد.'),
      el('div', { class: 'row' },
        errors ? link('صلّح أخطاءك', '#mistakes', { cls: 'primary', icon: 'next' }) : null,
        n ? link(`محطة: ${n.name}`, `#station-${n.id}`, { cls: errors ? '' : 'primary', icon: 'next' }) : null,
        link('اليوم', '#today', { cls: 'quiet' }))));
  }
  function show(): void {
    bar.setAttribute('aria-valuenow', String(i));
    (bar.firstElementChild as HTMLElement).style.width = `${total ? (i / total) * 100 : 0}%`;
    const id = queue[i];
    if (!id) { summary(); return; }
    let goal: string | Node = '';
    let models: Phrase[] = [];
    let decoy = '';
    const scene = id.startsWith('s-') ? scenes.find((s) => 's-' + s.id === id) : undefined;
    const phrase = phraseById.get(id);
    const word = wordById.get(id);
    if (scene) {
      const l = P(scene.line);
      goal = el('span', {}, 'مشهد ربحته: ', el('b', {}, scene.title), '. بيقلك ', de(l[0]), '. شو بترد؟');
      models = scene.replies;
      decoy = pick(scene.rounds).reply[0];
      void say(scene.line[2] ?? scene.line[0], 'fast');
    } else if (phrase) {
      goal = A(phrase.phrase[1]);
      models = [phrase.phrase];
      decoy = pick(allPhrases.filter((p) => p.station === phrase.station && p !== phrase)).phrase[0];
    } else if (word) {
      goal = word.ar;
      models = [[word.de, word.extra ? `${word.ar} (${word.extra})` : word.ar]];
      decoy = pick([...wordById.values()].filter((w) => w.id !== word.id && /^d(er|ie|as) /.test(w.de) === /^d(er|ie|as) /.test(word.de))).de;
    }
    set(box, el('span', { class: 'count' }, `${i + 1} من ${total}`), speakTask({
      goal, models, decoys: [decoy], seconds: scene ? 6 : 5,
      done: (r) => { store.review(id, r !== 'miss'); if (r !== 'miss') good++; i++; show(); },
    }));
  }
  show();
};

/* ---------- دفتر الأخطاء: نفس نوع الغلط، بجملة جديدة ---------- */
const TRAIN_TAGS: ErrorTag[] = ['verb2', 'verbEnd', 'order'];

/** من محطات خلّصها الطالب. وإذا ما فيها تمرين من هالنوع، من مستواه. */
function drillFor(tag: ErrorTag): { train?: TrainStep; wrong?: { goal: string; ok: Phrase[]; no: WrongAnswer } } {
  const max = LEVELS.indexOf(store.state.level);
  const seen = new Set(store.state.errors.map((e) => e.right));
  const pools = [stations.filter((s) => store.stationDone(s.id)), stations.filter((s) => LEVELS.indexOf(s.level) <= max || store.stationDone(s.id))];
  const from = <T>(get: (s: (typeof stations)[number]) => T[]): T[] => pools.map((p) => p.flatMap(get)).find((x) => x.length > 0) ?? [];
  if (TRAIN_TAGS.includes(tag)) {
    const all = from((s) => s.train.filter((t) => {
      const w = parseTrain(t.de);
      if (w.length < 4) return false;
      if (tag === 'verbEnd') return w.some((x) => x.kind === 'end' || x.kind === 'subverb');
      if (tag === 'verb2') return !/^(\*|Ich\b|Wir\b)/.test(t.de);
      return true;
    }));
    const fresh = all.filter((t) => !seen.has(D(parseTrain(t.de).map((w) => w.text).join(' ')) + '.'));
    return { train: pick(fresh.length ? fresh : all) };
  }
  const all = from((s) => yourTurns(s.dialog).filter((t) => t.no[2] === tag));
  const fresh = all.filter((t) => !seen.has(D(t.ok[0]![0])));
  return { wrong: pick(fresh.length ? fresh : all) };
}

export const mistakesView: View = (host) => {
  const box = el('div', {});
  function list(): void {
    const by = new Map<ErrorTag, number>();
    store.state.errors.forEach((e) => by.set(e.tag, (by.get(e.tag) ?? 0) + 1));
    const tags = [...by].sort((a, b) => b[1] - a[1]);
    if (!tags.length) {
      set(box, el('div', { class: 'empty' }, el('h2', {}, 'الدفتر فاضي'), el('p', {}, 'أول ما تغلط بتركيب قطار أو باختيار جواب، منسجّل نوع الغلط هون ومنرجّعلك ياه بجملة جديدة.'), link('ابدأ محطة', '#map', { cls: 'primary' })));
      return;
    }
    set(box, tags.map(([tag, count]) => {
      const last = store.state.errors.filter((e) => e.tag === tag).at(-1)!;
      return el('section', { class: 'mistake' },
        el('div', { class: 'mistake-top' }, el('h2', {}, ERROR_NAMES[tag].name), el('span', { class: 'chip' }, count === 1 ? 'مرة' : count === 2 ? 'مرتين' : `${count} مرات`)),
        el('p', { class: 'sub' }, ERROR_NAMES[tag].tip),
        el('p', { class: 'trap' }, de(last.wrong, 'struck'), de(last.right, 'fixed')),
        btn('صلّحها بجملة جديدة', () => drill(tag), { cls: 'primary' }));
    }));
  }
  function drill(tag: ErrorTag): void {
    const d = drillFor(tag);
    const end = (ok: boolean) => {
      if (ok) store.fixError(tag);
      set(box, el('div', { class: 'arrived' }, el('h2', {}, ok ? 'هالغلطة خفّت' : 'لسا بدها شوي'), el('p', {}, ERROR_NAMES[tag].tip),
        el('div', { class: 'row' }, btn('جملة تانية', () => drill(tag), { cls: 'primary' }), btn('الدفتر', list, { cls: 'quiet' }))));
    };
    set(box, d.train ? trainTask(d.train, end) : speakTask({ goal: A(d.wrong!.goal), models: d.wrong!.ok, wrong: d.wrong!.no, done: (r) => end(r !== 'miss') }));
  }
  host.append(head('دفتر الأخطاء', 'نوع الغلط أهم من الغلطة نفسها. صلّح النوع، بتتصلّح مية جملة.', ['العدّة', '#kit']), box);
  list();
};

