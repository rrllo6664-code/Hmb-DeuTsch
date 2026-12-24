import { A, clipsOf, D, P, say, store, type View } from '../app';
import { phrasesOf, station, stationsOf, wordsOf } from '../content';
import { stationSpoken } from '../content/spoken';
import { lessonOf } from '../content/teach';
import type { NpcTurn, Phrase, Rule, Station, Turn, Word, YouTurn } from '../content/types';
import { stationCasts } from '../content/casts';
import { canSpeak, clipUrl, fetchClips, stopSpeaking, useCast } from '../core/speech';
import { createStage, type Stage } from '../stage/stage';
import { pick, shuffle } from '../core/text';
import { tokens } from '../core/vocab';
import { add, btn, de, el, iconBtn, link, reducedMotion, set, type Child } from '../ui/dom';
import { icon } from '../ui/icons';
import { audio, choiceTask, phraseRow, runner, speakTask, trainTask, trainView, type Step } from '../ui/parts';

/* ---------- 1) الكلمات: خمسة خمسة، اسمع وعيد وبعدها اختار المعنى ---------- */
const BATCH = 5;
const genderOf = (w: Word) => /^(der|die|das) /.exec(w.de)?.[1];
const wordDe = (w: Word, cls: string): Child => {
  const g = genderOf(w);
  return el('span', { class: `word ${cls}`, lang: 'de', dir: 'ltr' }, g ? [de(g, 'art ' + g), ' '] : null, de(g ? w.de.slice(4) : w.de));
};
const wordsStep = (s: Station): Step => (host, next) => {
  const words = lessonOf(s.id).words;
  const batches = Array.from({ length: Math.ceil(words.length / BATCH) }, (_, i) => words.slice(i * BATCH, (i + 1) * BATCH));
  /* آخر دفعة من كلمة أو كلمتين بتنضم للي قبلها */
  if (batches.length > 1 && batches.at(-1)!.length < 3) batches.at(-2)!.push(...batches.pop()!);
  const box = el('div', {});
  function teach(b: number, i: number): void {
    const batch = batches[b];
    if (!batch) { next(); return; }
    const w = batch[i];
    if (!w) { quiz(b, shuffle(batch).map((x) => ({ w: x, again: false }))); return; }
    const go = btn('عدتها، اللي بعدها', () => { store.spoke(); teach(b, i + 1); }, { cls: 'primary', icon: 'next' });
    set(box, el('div', { class: 'task shadow' },
      el('span', { class: 'count' }, `كلمة ${b * BATCH + i + 1} من ${words.length}`),
      wordDe(w, 'big'), el('p', { class: 'ar' }, w.ar),
      w.extra ? el('p', { class: 'fast' }, genderOf(w) ? 'الجمع: ' : 'مع er / sie: ', de(w.extra)) : null, audio([w.de, w.ar]),
      el('div', { class: 'row' }, go, btn('بعرف هالدفعة، اختبرني', () => teach(b, batch.length), { cls: 'quiet' }))));
    void say(w.de);
    go.focus({ preventScroll: true });
  }
  function quiz(b: number, left: { w: Word; again: boolean }[]): void {
    const q = left.shift();
    if (!q) { teach(b + 1, 0); return; }
    const others = shuffle(words.filter((x) => x.ar !== q.w.ar)).slice(0, 3).map((x) => x.ar);
    set(box, el('span', { class: 'count' }, q.again ? 'مرة تانية لتثبت' : 'شو معناها؟'), audio([q.w.de, q.w.ar]),
      choiceTask(q.w.de, [q.w.ar, ...others], 0, (ok) => {
        /* الغلط بيرجع مرة وحدة بآخر الدفعة */
        if (!ok && !q.again) left.push({ w: q.w, again: true });
        quiz(b, left);
      }));
    void say(q.w.de);
  }
  host.append(el('h2', {}, 'الكلمات أول'), el('p', { class: 'sub' }, 'هدول الكلمات اللي رح تحكي فيهن بهالمحطة. اسمع كل وحدة وعيدها بصوت عالي.'), box);
  teach(0, 0);
};

/* ---------- 2) الجمل: اسمع وعيد، وبعدها كمّل الكلمة الناقصة ---------- */
const phrasesStep = (s: Station): Step => (host, next) => {
  const GROUP = 3;
  const box = el('div', {});
  const taught = new Set(lessonOf(s.id).words.flatMap((w) => tokens(w.de)));
  /** الكلمة اللي منشيلها: من كلمات الدرس إذا في، وإلا أطول كلمة. ولا مرة اسم الطالب أو مدينته. */
  const blankOf = (raw: string): string => {
    const list = raw.replace(/\{\w+\}/g, ' ').split(/[\s.,!?…–]+/).filter((x) => x.length > 1);
    const known = list.slice(1).filter((x) => taught.has(x.toLowerCase()));
    return [...(known.length ? known : list)].sort((x, y) => y.length - x.length)[0]!;
  };
  function repeat(i: number): void {
    const raw = s.phrases[i];
    if (!raw || (i > 0 && i % GROUP === 0)) { complete(i - ((i - 1) % GROUP) - 1, i); return; }
    card(i);
  }
  function card(i: number): void {
    const raw = s.phrases[i]!;
    const p = P(raw);
    const go = btn('عدتها، اللي بعدها', () => { store.spoke(); repeat(i + 1); }, { cls: 'primary', icon: 'next' });
    set(box, el('div', { class: 'task shadow' },
      el('span', { class: 'count' }, `${i + 1} من ${s.phrases.length}`),
      de(p[0], 'big'), el('p', { class: 'ar' }, p[1]), audio(raw),
      p[2] ? el('p', { class: 'fast' }, icon('bolt'), 'بالحكي السريع: ', de(p[2])) : null,
      el('div', { class: 'row' }, go)));
    void say(raw[0]);
    go.focus({ preventScroll: true });
  }
  function complete(i: number, end: number): void {
    if (i >= end) { if (end >= s.phrases.length) next(); else card(end); return; }
    const raw = s.phrases[i]!;
    const word = blankOf(raw[0]);
    const decoys = shuffle([...new Set(s.phrases.filter((x) => x !== raw).map((x) => blankOf(x[0])))].filter((x) => x.toLowerCase() !== word.toLowerCase())).slice(0, 2);
    const gap = D(raw[0].replace(new RegExp(`(?<![A-Za-zÄÖÜäöüß{])${word}(?![A-Za-zÄÖÜäöüß}])`), '____'));
    set(box, el('span', { class: 'count' }, 'كمّل الجملة'), el('p', { class: 'ar' }, A(raw[1])),
      choiceTask(gap, [word, ...decoys], 0, () => complete(i + 1, end), true, () => { void say(raw[0]); }));
  }
  host.append(el('h2', {}, 'اسمع وعيد بصوت عالي'), el('p', { class: 'sub' }, 'نفس الكلمات، بس صارت جمل. خد الجملة قطعة وحدة، متل أغنية.'), box);
  card(0);
};

/* ---------- 3) بدّل قطعة، بتطلع جملة جديدة ---------- */
const swapStep = (s: Station): Step => (host, next) => {
  const join = (frame: string, x: string) => frame.replace('{}', x);
  const full = ([g, a]: Phrase): Phrase => [join(s.swap.frame[0], g), join(s.swap.frame[1], a)];
  const left = shuffle(s.swap.slots).map((slot) => ({ slot, again: false }));
  const total = left.length;
  let won = 0;
  const box = el('div', {});
  function show(): void {
    const q = left.shift();
    if (!q) { next(); return; }
    const model = full(q.slot);
    set(box, el('span', { class: 'count' }, q.again ? 'مرة تانية لتثبت' : `${won + 1} من ${total}`),
      speakTask({
        goal: A(model[1]), seconds: 5, models: [model],
        decoys: [full(s.swap.slots.find((x) => x !== q.slot)!)[0]],
        done: (r) => {
          if (r === 'miss' && !q.again) left.push({ ...q, again: true }); else if (!q.again) won++;
          show();
        },
      }));
  }
  /* أول شي بيسمع القطع كلها، وبعدها بيحكي */
  set(box, el('p', { class: 'cue' }, 'اسمع كل جملة وعيدها. بعدها رح تقولهن لحالك.'), s.swap.slots.map((x) => phraseRow(full(x))),
    el('div', { class: 'row' }, btn('سمعتهن، دوري', show, { cls: 'primary', icon: 'next' })));
  host.append(el('h2', {}, 'جملة وحدة، ست استخدامات'),
    el('p', { class: 'sub' }, 'القالب: ', de(D(s.swap.frame[0]).replace(/\{\}\.?/, '…'), 'frame')), box);
};

/** الشخص اللي بتحكي معه بهالمحطة، مرسوم فوق الحوار */
function person(s: Station, host: HTMLElement): { show: Stage | null; stop: () => void } {
  const cast = stationCasts[s.id];
  if (!cast) return { show: null, stop: () => {} };
  const teacher = store.state.settings.voice;
  useCast({ npc: cast.voice, me: teacher === cast.voice ? (cast.voice === 'anna' ? 'lena' : 'anna') : teacher });
  const show = createStage(cast);
  host.classList.add('acted');
  show.prepare(s.dialog.flatMap((t) => (t.kind === 'surprise' ? t.branches.flat() : [t])).flatMap((t) => (t.kind === 'npc' ? [t.line[0], t.line[2] ?? ''] : [])).flatMap((x) => (x && clipUrl(D(x))) || []));
  return { show, stop: () => { show.stop(); useCast(null); host.classList.remove('acted'); } };
}

/* ---------- 5) اسمع الموقف كامل: كل كلماته صارت معروفة ---------- */
const listenStep = (s: Station): Step => (host, next) => {
  let alive = true;
  const { show, stop } = person(s, host);
  let shown = !canSpeak;
  const lines = s.dialog.flatMap((t): { p: Phrase; me: boolean }[] =>
    t.kind === 'npc' ? [{ p: t.line, me: false }]
      : t.kind === 'you' ? [{ p: t.ok[0]!, me: true }]
        : [{ p: t.branches[0]![0].line, me: false }, { p: t.branches[0]![1].ok[0]!, me: true }]);
  const chat = el('div', { class: 'chat' });
  const actions = el('div', { class: 'row' });
  function draw(active = -1): void {
    set(chat, lines.map((l, i) => {
      const p = P(l.p);
      return el('div', { class: `bubble ${l.me ? 'me' : ''} ${i === active ? 'active' : ''}` },
        shown ? [de(p[0], 'line'), el('span', { class: 'ar' }, p[1])] : el('span', { class: 'waves', 'aria-label': l.me ? 'إنت' : 'الشخص التاني' }, icon('sound'), icon('sound')));
    }));
  }
  /* رقم التشغيلة: كبسة تانية ما بتشغّل نسختين فوق بعض */
  let round = 0;
  async function play(): Promise<void> {
    const mine = ++round;
    set(actions, btn('وقّف', () => { round++; stopSpeaking(); draw(); actionsRow(true); }, { cls: 'quiet', icon: 'stop' }));
    for (let i = 0; i < lines.length; i++) {
      draw(i);
      if (lines[i]!.me) show?.mood('listen');
      const r = await say(lines[i]!.p[0], 'normal', lines[i]!.me ? 1 : 0);
      if (!alive || mine !== round) return;
      if (r === 'silent') { shown = true; break; }
    }
    draw();
    actionsRow(true);
  }
  function actionsRow(heard: boolean): void {
    set(actions,
      canSpeak ? btn(heard ? 'اسمعه مرة تانية' : 'شغّل الحوار', () => { void play(); }, { cls: heard ? '' : 'primary', icon: 'play' }) : null,
      !shown ? btn('فرجيني الكتابة', () => { shown = true; draw(); actionsRow(heard); }, { cls: 'quiet' }) : null,
      heard || shown ? btn('كمّل', next, { cls: 'primary', icon: 'next' }) : null);
  }
  draw();
  actionsRow(!canSpeak);
  host.append(el('h2', {}, 'اسمع أول، بلا ما تقرا'),
    el('p', { class: 'sub' }, A(s.scene), ' ', canSpeak ? 'صرت بتعرف كلمات دورك. اسمع كيف بيمشي الحديث، وبعدها بيجي دورك.' : 'متصفحك ما بيدعم النطق، فاقرا الحوار.'), show?.el ?? '', chat, actions);
  return () => { alive = false; stop(); };
};

/* ---------- 6) الحوار مع مفاجأة ---------- */
const dialogStep = (s: Station): Step => (host, next) => {
  const turns: (NpcTurn | YouTurn)[] = [];
  let surpriseAt = -1;
  s.dialog.forEach((t: Turn) => {
    if (t.kind === 'surprise') { surpriseAt = turns.length; turns.push(...pick(t.branches)); } else turns.push(t);
  });
  const chat = el('div', { class: 'chat', 'aria-live': 'polite' });
  const box = el('div', {});
  let i = 0;
  let alive = true;
  let again: void | (() => void);
  const { show, stop } = person(s, host);
  const leave = () => { alive = false; stop(); again?.(); };
  function step(): void {
    if (!alive) return;
    const t = turns[i];
    if (!t) {
      show?.mood('wave');
      set(box, el('div', { class: 'row' }, btn('عيد الحوار (ممكن تطلع مفاجأة غيرها)', () => { leave(); set(host); again = dialogStep(s)(host, next); }, { icon: 'replay' }), btn('كمّل', next, { cls: 'primary', icon: 'next' })));
      return;
    }
    if (t.kind === 'npc') {
      const p = P(t.line);
      const ar = el('span', { class: 'ar', hidden: true }, p[1]);
      chat.append(el('div', { class: 'bubble' }, i === surpriseAt ? el('span', { class: 'chip hot' }, 'مفاجأة') : null, de(p[0], 'line'), ar,
        el('span', { class: 'bubble-tools' }, audio(t.line), btn('شو يعني؟', (e) => { ar.hidden = false; (e.currentTarget as HTMLElement).remove(); }, { cls: 'quiet small' }))));
      set(box);
      i++;
      void say(t.line[2] ?? t.line[0], 'normal').then(step);
      return;
    }
    show?.mood('listen');
    set(box, speakTask({
      goal: A(t.goal), models: t.ok, wrong: t.no, seconds: 6, decoys: [pick(s.phrases)[0]],
      done: (r) => {
        const p = P(t.ok[0]!);
        chat.append(el('div', { class: 'bubble me' }, de(p[0], 'line'), el('span', { class: 'ar' }, p[1])));
        i++;
        show?.mood(r === 'miss' ? 'puzzled' : 'happy');
        set(box);
        if (show && !reducedMotion()) window.setTimeout(step, 700); else step();
      },
    }));
    box.scrollIntoView({ block: show ? 'end' : 'nearest', behavior: 'smooth' });
  }
  host.append(el('h2', {}, 'هلق دورك تحكي'), el('p', { class: 'sub' }, A(s.scene)), show?.el ?? '', chat, box);
  step();
  return leave;
};

/* ---------- 4) القطار، وبعده القاعدة بسطر ---------- */
export function ruleCard(r: Rule, level: Station['level']): HTMLElement {
  const arabic = el('div', { class: 'rule-ar' }, el('p', { class: 'rule-line' }, r.line), el('p', {}, el('b', {}, 'الجسر من العربي: '), r.bridge),
    el('details', {}, el('summary', {}, 'ليش؟ بدي تفاصيل أكتر'), el('p', {}, r.more)));
  if (!r.de) return el('section', { class: 'rule' }, el('h3', {}, r.title), arabic);
  const german = el('p', { class: 'rule-de', lang: 'de', dir: 'ltr' }, r.de);
  if (level === 'B2') {
    arabic.hidden = true;
    const b = btn('اشرحلي بالعربي', () => { arabic.hidden = false; b.remove(); }, { cls: 'quiet small' });
    return el('section', { class: 'rule' }, el('h3', {}, r.title), german, b, arabic);
  }
  return el('section', { class: 'rule' }, el('h3', {}, r.title), arabic, german);
}

const trainStep = (s: Station): Step => (host, next) => {
  let i = 0;
  const box = el('div', {});
  function show(): void {
    if (i >= s.train.length) {
      set(box, trainView(s.train[s.train.length - 1]!), ruleCard(s.rule, s.level), el('div', { class: 'row' }, btn('فهمت، كمّل', next, { cls: 'primary', icon: 'next' })));
      window.scrollTo({ top: 0 });
      return;
    }
    set(box, el('span', { class: 'count' }, `${i + 1} من ${s.train.length}`), trainTask(s.train[i]!, () => { i++; show(); }));
  }
  host.append(el('h2', {}, 'كبّر القطار'), el('p', { class: 'sub' }, 'نفس الجملة عم تكبر. ركّب العربات بالترتيب.'), box);
  show();
};

/* ---------- قراءة وكتابة (B1, B2) ---------- */
const readStep = (s: Station): Step => (host, next) => {
  const r = s.read!;
  const ar = el('p', { class: 'ar', hidden: true }, r.ar);
  const box = el('div', {});
  let i = 0;
  const show = () => {
    const q = r.questions[i];
    if (!q) { next(); return; }
    set(box, choiceTask(q.q, q.options, q.correct, () => { i++; show(); }));
  };
  host.append(el('h2', {}, 'اقرا وافهم الفكرة'),
    el('article', { class: 'paper', lang: 'de', dir: 'ltr' }, el('h3', {}, r.title), r.de.split('\n').map((x) => el('p', {}, x))),
    el('div', { class: 'row' }, canSpeak ? btn('اسمعه', () => { void say(r.de); }, { icon: 'speaker' }) : null, btn('الترجمة', (e) => { ar.hidden = false; (e.currentTarget as HTMLElement).remove(); }, { cls: 'quiet' })),
    ar, box);
  show();
};
const writeStep = (s: Station): Step => (host, next) => {
  const w = s.write!;
  const field = el('textarea', { id: 'write', rows: 8, lang: 'de', dir: 'ltr', placeholder: 'Sehr geehrte …', spellcheck: 'false' });
  const box = el('div', {});
  const showModel = btn('قارن مع النموذج', () => {
    set(box, el('article', { class: 'paper', lang: 'de', dir: 'ltr' }, D(w.model).split('\n').map((x) => el('p', {}, x))),
      el('details', {}, el('summary', {}, 'الترجمة'), el('p', {}, A(w.modelAr))),
      el('p', { class: 'cue' }, 'كل النقاط موجودة عندك؟ شو الجملة من النموذج اللي بدك تسرقها؟'),
      el('div', { class: 'row' }, btn('كمّل', next, { cls: 'primary', icon: 'next' })));
    showModel.remove();
    box.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, { cls: 'primary' });
  host.append(el('h2', {}, 'اكتب'), el('label', { for: 'write', class: 'goal' }, w.task), el('ul', { class: 'points' }, w.points.map((x) => el('li', {}, x))), field, el('div', { class: 'row' }, showModel), box);
};

/* ---------- الختام: الشارع والمهمة ---------- */
const finishStep = (s: Station): Step => (host, next) => {
  add(host, [el('h2', {}, 'قبل ما تنزل بهالمحطة'),
    s.street ? el('section', { class: 'street' },
      el('div', {}, el('span', { class: 'chip' }, 'رسمي'), de(D(s.street.formal), 'line')),
      el('div', {}, el('span', { class: 'chip hot' }, 'بالشارع'), de(D(s.street.street), 'line'), audio([s.street.street, ''])),
      el('p', { class: 'ar' }, s.street.ar), el('p', { class: 'sub' }, s.street.note)) : null,
    el('section', { class: 'mission' }, icon('flag'), el('div', {}, el('h3', {}, 'مهمتك من الحياة'), el('p', {}, D(s.mission)))),
    el('div', { class: 'row' }, btn('خلصت المحطة', next, { cls: 'primary', icon: 'check' }))]);
};

export function stationSteps(s: Station): { name: string; run: Step }[] {
  return [
    /* الترتيب مقصود: ولا خطوة بتطلب كلمة ما مرقت بخطوة قبلها */
    { name: 'كلمات', run: wordsStep(s) },
    { name: 'عيد', run: phrasesStep(s) },
    { name: 'بدّل', run: swapStep(s) },
    { name: 'القطار', run: trainStep(s) },
    { name: 'اسمع', run: listenStep(s) },
    { name: 'احكي', run: dialogStep(s) },
    ...(s.read ? [{ name: 'اقرا', run: readStep(s) }] : []),
    ...(s.write ? [{ name: 'اكتب', run: writeStep(s) }] : []),
    { name: 'المهمة', run: finishStep(s) },
  ];
}

export function nextStation(after?: Station): Station | undefined {
  const line = stationsOf(after?.level ?? store.state.level);
  return line.find((x) => !store.stationDone(x.id));
}

const sign = (s: Station, h1 = true): HTMLElement => el('div', { class: `sign ${s.level}` },
  el('span', { class: 'badge' }, s.level),
  el('div', {}, de(s.nameDe, 'sign-de'), h1 ? el('h1', { tabindex: '-1' }, s.name) : el('p', {}, s.name)));

export const stationView: View = (host, id) => {
  const s = station(id);
  if (!s) { host.append(el('h1', { tabindex: '-1' }, 'هالمحطة مش موجودة'), link('ارجع للخريطة', '#map', { cls: 'primary' })); return; }
  const steps = stationSteps(s);
  let clean: void | (() => void);
  /* أصوات المحطة بتنزل من هلق، حتى ما تتأخر أو تنقطع بالباص */
  let here = true;
  const urls: string[] = [];
  stationSpoken(s, (_, ...texts) => { for (const t of texts) if (t) urls.push(...clipsOf(t)); });
  void fetchClips(urls, undefined, () => here);

  function overview(): void {
    const at = store.stationStep(s!.id);
    const done = store.stationDone(s!.id);
    set(host, el('a', { class: 'back', href: '#map' }, icon('back'), 'الخريطة'), sign(s!),
      el('p', { class: 'lead' }, 'بعد هالمحطة ', el('b', {}, s!.can), '.'),
      el('p', { class: 'sub' }, A(s!.scene)),
      el('div', { class: 'row start' }, btn(at > 0 ? `كمّل من «${steps[at]?.name ?? steps[0]!.name}»` : done ? 'عيد المحطة' : 'ابدأ المحطة', () => run(at), { cls: 'primary big', icon: 'play' }),
        at > 0 ? btn('من الأول', () => run(0), { cls: 'quiet' }) : null),
      store.state.missions[s!.id] ? el('p', { class: 'verdict ok' }, icon('check'), 'عملت مهمتها بالحياة الحقيقية') : done
        ? el('section', { class: 'mission' }, icon('flag'), el('div', {}, el('h3', {}, 'مهمتك من الحياة'), el('p', {}, s!.mission), btn('عملتها عن جد!', () => { store.state.missions[s!.id] = store.today(); store.save(); overview(); }, { cls: 'good small' }))) : null,
      el('details', { class: 'fold', open: done }, el('summary', {}, `جمل المحطة (${s!.phrases.length})`), phrasesOf(s!).map((p) => phraseRow(p.phrase))),
      el('details', { class: 'fold' }, el('summary', {}, `كلمات المحطة (${wordsOf(s!.id).length})`), wordList(s!.id)),
      done ? el('details', { class: 'fold' }, el('summary', {}, 'القاعدة بسطر'), ruleCard(s!.rule, s!.level)) : null);
  }
  function run(from: number): void {
    set(host, el('div', { class: `runner ${s!.level}` },
      el('div', { class: 'runner-top' }, el('span', { class: `badge ${s!.level}` }, s!.level), el('b', {}, s!.name), iconBtn('x', 'اطلع من المحطة، وتقدّمك محفوظ', () => { clean?.(); clean = undefined; overview(); }))));
    clean = runner(host.firstElementChild as HTMLElement, steps, from, (i) => store.setStep(s!.id, i), finished);
  }
  function finished(): void {
    const first = !store.stationDone(s!.id);
    store.finishStation(s!.id);
    const n = nextStation(s!);
    set(host, sign(s!, false), el('div', { class: 'arrived' }, el('h1', { tabindex: '-1' }, 'وصلت! ', s!.can, '.'),
      el('p', {}, first ? 'جمل وكلمات هالمحطة دخلت على مراجعتك. رح ترجعلك شوي شوي.' : 'مراجعة حلوة. كل مرة بتصير أسرع.'),
      el('div', { class: 'row' },
        n ? link(`المحطة الجاية: ${n.name}`, `#station-${n.id}`, { cls: 'primary', icon: 'next' }) : link('الخريطة', '#map', { cls: 'primary' }),
        link('راجع هلق', '#review', {}), btn('صفحة المحطة', overview, { cls: 'quiet' }))));
    host.querySelector('h1')?.focus();
  }
  overview();
  return () => { here = false; clean?.(); };
};

export function wordList(id: string): Child {
  return el('ul', { class: 'words' }, wordsOf(id).map((w) => {
    const g = /^(der|die|das) /.exec(w.de)?.[1];
    return el('li', {}, el('span', { class: 'word' }, g ? [de(g, 'art ' + g), ' '] : null, de(g ? w.de.slice(4) : w.de)),
      el('span', { class: 'ar' }, w.ar), w.extra ? de(w.extra, 'extra') : null,
      canSpeak ? iconBtn('speaker', `اسمع ${w.de}`, () => { void say(w.de); }) : null);
  }));
}
