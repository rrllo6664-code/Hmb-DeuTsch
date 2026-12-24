import { A, D, P, say, store, type View } from '../app';
import { allWords, stations, wordsOf } from '../content';
import { appointments } from '../content/appointments';
import { aboutMe, alphabet, calls, letterGroups, sounds } from '../content/extras';
import { REASONS } from '../content/scenes';
import { berlin, slang } from '../content/slang';
import type { Slang, Word } from '../content/types';
import { canRecord, canSpeak, record, type Recording } from '../core/speech';
import { fold, pick, shuffle } from '../core/text';
import { add, btn, de, el, link, reducedMotion, set, toast } from '../ui/dom';
import { icon } from '../ui/icons';
import { choiceTask, head, phraseRow, speakTask } from '../ui/parts';

const KIT: [string, string] = ['العدّة', '#kit'];
const tile = (href: string, name: string, title: string, text: string, cls = '') => el('a', { class: 'tool ' + cls, href }, icon(name), el('span', { class: 'grow' }, el('b', {}, title), el('span', { class: 'sub' }, text)));

export const kitView: View = (host) => {
  add(host, [head('العدّة', 'أدوات لموقف محدد، بلا ترتيب. خد اللي بتحتاجه هلق.'),
    el('div', { class: 'tools' },
      tile('#appointments', 'today', 'عندي موعد بكرا', 'أهم الجمل قبل الدكتور أو الدائرة', 'lead-tool'),
      tile('#rescue', 'life', 'جمل النجاة', 'شو تقول لما ما تفهم'),
      tile('#about-me', 'me', 'احكي عن حالك', 'جمل جاهزة عنك إنت'),
      tile('#calls', 'phone', 'مكالمة تلفون', 'صوت بلا كتابة، متل الحقيقة'),
      tile('#sounds', 'sound', 'نطق للعرب', 'ü و ö، p و b، والحروف المتلاصقة'),
      tile('#alphabet', 'abc', 'المحطة صفر: الحروف', 'كيف بتنقرا الحروف الألمانية'),
      tile('#mistakes', 'book', 'دفتر الأخطاء', store.state.errors.length ? `${store.state.errors.length} بانتظار التصليح` : 'فاضي هلق'),
      tile('#street', 'chat', 'شارع برلين', 'عامية الشباب ولهجة برلين'),
      tile('#games', 'game', 'ألعاب سريعة', 'der/die/das، استماع، ومطر الكلمات')),
  ]);
};

/* ---------- عندي موعد بكرا ---------- */
export const appointmentsView: View = (host) => {
  add(host, [head('عندي موعد بكرا', 'لوين رايح؟', KIT), el('div', { class: 'tools' }, appointments.map((a) => tile(`#appointment-${a.id}`, a.icon, a.name, a.nameDe)))]);
};
export const appointmentView: View = (host, id) => {
  const a = appointments.find((x) => x.id === id);
  if (!a) { host.append(head('هالموعد مش موجود', undefined, ['المواعيد', '#appointments'])); return; }
  const box = el('div', {});
  const show = () => set(box,
    el('div', { class: 'row start' }, btn('تدرّب 5 دقايق', drill, { cls: 'primary big', icon: 'play' })),
    el('h2', {}, 'شو رح تقول'), a.say.map((p) => phraseRow(p, 1)),
    el('h2', {}, 'شو رح تسمع'), a.hear.map((h) => el('div', { class: 'exchange' }, phraseRow(h.line), el('div', { class: 'reply' }, phraseRow(h.reply, 1)))),
    el('h2', {}, 'جيب معك'), el('ul', { class: 'bring' }, a.bring.map((b, i) => el('li', {}, el('input', { type: 'checkbox', id: `b${i}` }), el('label', { for: `b${i}` }, b[1], ' ', de(b[0]))))),
    el('p', { class: 'tip' }, a.tip));
  function drill(): void {
    const items = [...a!.say.map((p) => ({ goal: A(p[1]), ok: p, hear: '' })), ...a!.hear.map((h) => ({ goal: '', ok: h.reply, hear: h.line[0], ar: h.line[1] }))];
    let i = 0;
    let good = 0;
    const next = () => {
      const it = items[i];
      if (!it) {
        set(box, el('div', { class: 'arrived' }, el('h2', {}, 'إنت جاهز'), el('p', {}, `رديت على ${good} من ${items.length}. خد نفس، وكون هنيك قبل بخمس دقايق.`),
          el('div', { class: 'row' }, btn('شوف الجمل', show, { cls: 'primary' }), btn('مرة تانية', drill, { cls: 'quiet' }))));
        return;
      }
      set(box, el('span', { class: 'count' }, `${i + 1} من ${items.length}`),
        speakTask({
          goal: it.hear ? el('span', {}, 'بيقلك ', de(D(it.hear)), ' شو بترد؟') : it.goal, models: [it.ok], decoys: [pick(items.filter((x) => x !== it)).ok[0]], seconds: 6,
          done: (r) => { if (r !== 'miss') good++; i++; next(); },
        }));
      if (it.hear) void say(it.hear);
      window.scrollTo({ top: 0 });
    };
    next();
  }
  host.append(head(a.name, de(a.nameDe), ['المواعيد', '#appointments']), box);
  show();
};

/* ---------- جمل النجاة ---------- */
export const rescueView: View = (host) => {
  const big = el('div', {});
  add(host, [head('جمل النجاة', 'احفظ أول وحدة من كل مجموعة. بتكفيك لأي حديث.', KIT),
    Object.values(REASONS).map((r) => el('section', {}, el('h2', {}, r.name), r.rescue.map((p) => phraseRow(p, 1)))),
    el('section', { class: 'panel show-card' }, el('h2', {}, 'فرجيها للشخص اللي قدامك'), el('p', { class: 'sub' }, 'إذا الكلام علق تمامًا، افتح هالبطاقة ومدّ الموبايل.'),
      btn('افتح البطاقة', () => { set(big, el('div', { class: 'big-card' }, de('Ich lerne Deutsch. Bitte sprechen Sie langsam und schreiben Sie wichtige Wörter auf. Danke!', 'big'), el('p', {}, 'عم أتعلم ألماني. احكي شوي شوي واكتبلي الكلمات المهمة من فضلك. شكرًا!'))); big.scrollIntoView({ block: 'center' }); }, { cls: 'primary' }), big)]);
};

/* ---------- احكي عن حالك ---------- */
export const aboutView: View = (host) => {
  add(host, [head('احكي عن حالك', store.state.profileSet ? 'هدول جملك إنت. احفظهن غيب، رح تحتاجهن كل أسبوع.' : 'هاي معلومات كمثال. حط معلوماتك لتصير الجمل عنك.', KIT),
    store.state.profileSet ? null : link('حط معلوماتي', '#me', { cls: 'primary' }),
    aboutMe.map((x) => el('div', { class: 'leveled' }, el('span', { class: `badge ${x.level}` }, x.level), phraseRow([x.de, x.ar], 1))),
    recorder('سجّل حالك دقيقة وحدة، واسمعها بعد أسبوع.')]);
};

/** تسجيل حر بيضل بالصفحة بس */
function recorder(text: string): HTMLElement | null {
  if (!canRecord) return null;
  let rec: Recording | null = null;
  const out = el('div', {});
  const b = btn('سجّل صوتي', async () => {
    if (rec) { const url = await rec.stop(); rec = null; set(b, icon('mic'), 'سجّل من جديد'); b.classList.remove('live'); set(out, el('audio', { controls: true, src: url }), el('p', { class: 'fine' }, icon('lock'), 'التسجيل على جهازك بس، وبيروح لما تترك الصفحة.')); return; }
    try { rec = await record(); set(b, icon('stop'), 'خلصت'); b.classList.add('live'); } catch { toast('الميكروفون مش مسموح بهالصفحة'); }
  }, { cls: 'mic', icon: 'mic' });
  return el('section', { class: 'panel' }, el('p', {}, text), b, out);
}

/* ---------- مكالمة ---------- */
export const callsView: View = (host) => {
  add(host, [head('مكالمة تلفون', 'ما في وجوه ولا إيدين ولا كتابة. بس صوت، وإنت.', KIT),
    canSpeak ? null : el('p', { class: 'warn' }, 'هالمتصفح ما بيدعم النطق، فالمكالمات رح تنعرض مكتوبة.'),
    el('div', { class: 'tools' }, calls.map((c) => el('a', { class: 'tool', href: `#call-${c.id}` }, el('span', { class: `badge ${c.level}` }, c.level), el('span', { class: 'grow' }, el('b', {}, c.title), el('span', { class: 'sub' }, c.setup)))))]);
};
export const callView: View = (host, id) => {
  const c = calls.find((x) => x.id === id);
  if (!c) { host.append(head('هالمكالمة مش موجودة', undefined, ['المكالمات', '#calls'])); return; }
  let alive = true;
  let repeats = 0;
  const box = el('div', {});
  const script = () => el('details', { class: 'fold' }, el('summary', {}, 'نص المكالمة'), c.turns.map((t) => el('div', { class: 'exchange' }, phraseRow(t.line), el('div', { class: 'reply' }, phraseRow(t.reply, 1)))));
  /* قبل المكالمة: الجمل اللي رح يحتاجها، حتى ما ينطلب منه شي ما شافه */
  function prepare(): void {
    set(box, el('p', { class: 'sub' }, c!.setup), el('h2', {}, 'جهّز حالك'), el('p', { class: 'sub' }, 'هدول الجمل اللي رح تحتاجها. اسمعها وعيدها، وبعدها رد عالتلفون.'),
      c!.turns.map((t) => phraseRow(t.reply, 1)), el('div', { class: 'row' }, btn('جاهز، خلّيه يرن', ring, { cls: 'primary big', icon: 'phone' })));
  }
  function ring(): void {
    window.scrollTo({ top: 0 });
    set(box, el('div', { class: 'phone ringing' }, el('span', { class: 'who' }, de(c!.who)), el('span', { class: 'sub' }, 'عم يتصل…'),
      el('div', { class: 'row' }, el('button', { type: 'button', class: 'round good', 'aria-label': 'رد', onclick: () => turn(0) }, icon('phone')))), el('p', { class: 'center sub' }, c!.setup));
  }
  function turn(i: number): void {
    if (!alive) return;
    const t = c!.turns[i];
    if (!t) { quiz(0, 0); return; }
    const task = el('div', {});
    set(box, el('div', { class: 'phone' }, el('span', { class: 'who' }, de(c!.who)), el('span', { class: 'waves' }, icon('sound'), icon('sound'), icon('sound')),
      canSpeak ? null : de(P(t.line)[0], 'line'),
      btn('Wie bitte? (عيدها)', () => { repeats++; void say(t.line[0], repeats % 2 ? 'normal' : 'slow'); }, { cls: 'on-dark small', icon: 'replay' })), task);
    void say(t.line[0]).then(() => {
      if (!alive || !task.isConnected) return;
      set(task, speakTask({ goal: A(t.goal), models: [t.reply], seconds: 8, decoys: [pick(c!.turns.filter((x) => x !== t)).reply[0]], done: () => turn(i + 1) }));
    });
  }
  function quiz(i: number, good: number): void {
    const q = c!.questions[i];
    if (q) { set(box, el('span', { class: 'count' }, 'سكّرت الخط. شو لقطت؟'), choiceTask(q.q, q.options, q.correct, (ok) => quiz(i + 1, good + (ok ? 1 : 0)))); return; }
    set(box, el('div', { class: 'arrived' }, el('h2', {}, good === c!.questions.length ? 'لقطت كل المهم' : `لقطت ${good} من ${c!.questions.length}`),
      el('p', {}, repeats ? 'طلبت الإعادة، وهاد بالضبط الصح بالتلفون.' : 'المرة الجاية جرّب تطلب إعادة: Wie bitte?'),
      el('div', { class: 'row' }, btn('المكالمة من جديد', () => { repeats = 0; ring(); }, { cls: 'primary' }), link('مكالمة تانية', '#calls', { cls: 'quiet' }))), script());
  }
  host.append(head(c.title, undefined, ['المكالمات', '#calls']), box);
  prepare();
  return () => { alive = false; };
};

/* ---------- نطق ---------- */
export const soundsView: View = (host) => {
  add(host, [head('نطق للعرب', 'هدول الأصوات اللي بيغيّروا المعنى إذا انلفظوا غلط.', KIT), el('div', { class: 'tools' }, sounds.map((s) => el('a', { class: 'tool', href: `#sound-${s.id}` }, el('span', { class: 'grow' }, el('b', { class: 'sound-name' }, s.title), el('span', { class: 'sub', dir: 'ltr', lang: 'de' }, s.pairs[0]!.join(' / '))), icon('next')))) ]);
};
export const soundView: View = (host, id) => {
  const s = sounds.find((x) => x.id === id);
  if (!s) { host.append(head('مش موجود', undefined, ['النطق', '#sounds'])); return; }
  const box = el('div', {});
  let left = shuffle([...s.pairs, ...s.pairs]);
  let good = 0;
  function game(): void {
    const p = left.pop();
    if (!p) { set(box, el('div', { class: 'arrived' }, el('h2', {}, `ميّزت ${good} من ${s!.pairs.length * 2}`), el('p', {}, 'هلق الأصعب: قولهن إنت، وسجّل حالك.'), btn('العب من جديد', () => { left = shuffle([...s!.pairs, ...s!.pairs]); good = 0; game(); }, { cls: 'primary' }))); return; }
    const right = Math.random() < 0.5 ? 0 : 1;
    set(box, el('div', { class: 'row' }, btn('شو سمعت؟', () => { void say(p[right]); }, { icon: 'speaker' })), choiceTask('أي كلمة سمعت؟', [...p], right, (ok) => { if (ok) good++; game(); }));
    void say(p[right]);
  }
  add(host, [head(s.title, s.tip, ['النطق', '#sounds']), el('p', { class: 'tip' }, s.mouth),
    el('h2', {}, 'اسمع الفرق'), el('div', { class: 'pairs' }, s.pairs.map((p) => el('div', { class: 'pair', dir: 'ltr' }, p.map((w) => el('button', { type: 'button', class: 'tile', lang: 'de', onclick: () => { void say(w); } }, w))))),
    canSpeak ? el('section', {}, el('h2', {}, 'اختبر أذنك'), box) : null,
    el('h2', {}, 'بكلمات بتحتاجها'), s.words.map((w) => phraseRow(w)), recorder('قول الكلمات وقارن صوتك.')]);
  if (canSpeak) set(box, btn('ابدأ', game, { cls: 'primary', icon: 'play' }));
};
export const alphabetView: View = (host) => {
  const grid = (items: typeof alphabet) => el('div', { class: 'letters' }, items.map(([l, ar, w, m]) => el('button', { type: 'button', class: 'letter', 'aria-label': `${l}، ${w}`, onclick: () => { void say(w); } },
    el('b', { lang: 'de', dir: 'ltr' }, l.replace(/ \(.*/, '')), l.includes('(') ? el('small', {}, l.replace(/.*\((.*)\)/, '$1')) : null, el('span', {}, ar), el('span', { class: 'ex' }, de(w), ' ', m))));
  add(host, [head('المحطة صفر: الحروف', 'اضغط الحرف واسمع كلمة فيه. الألماني بينقرا متل ما بينكتب تقريبًا، أسهل من الإنجليزي.', KIT),
    el('h2', {}, 'حروف مع بعض بتعطي صوت جديد'), grid(letterGroups), el('h2', {}, 'الحروف'), grid(alphabet),
    el('div', { class: 'row' }, link('جاهز لأول محطة', '#station-hallo', { cls: 'primary', icon: 'next' }))]);
};

/* ---------- شارع برلين ---------- */
export const streetView: View = (host) => {
  const TIER = { friendly: 'ودّي', informal: 'غير رسمي', rude: 'فظّ، للفهم بس' };
  let family = true;
  const list = el('div', { class: 'slangs' });
  const q = el('input', { id: 'street-q', type: 'search', placeholder: 'دوّر بالعربي أو الألماني', autocomplete: 'off', oninput: () => draw() });
  const filter = el('input', { id: 'street-f', type: 'checkbox', checked: true, onchange: () => { family = filter.checked; draw(); } });
  const card = (s: Slang) => el('article', { class: 'slang ' + s.tier }, el('div', { class: 'row start tight' }, el('span', { class: 'chip' + (s.tier === 'rude' ? ' hot' : '') }, s.standard ? s.tone : TIER[s.tier])),
    de(s.term, 'line'), s.standard ? el('p', { class: 'sub' }, 'بالفصحى: ', de(s.standard)) : null, el('p', {}, s.meaning), phraseRow([s.example, s.exampleAr]), s.note ? el('p', { class: 'sub' }, s.note) : null);
  function draw(): void {
    const f = fold(q.value);
    const hit = [...slang, ...berlin].filter((s) => (!family || s.kids !== false) && (!f || fold([s.term, s.meaning, s.example, s.exampleAr, s.note, s.standard ?? ''].join(' ')).includes(f)));
    set(list, hit.length ? hit.map(card) : el('p', { class: 'empty' }, 'ما لقيت شي. جرّب كلمة أقصر.'));
  }
  add(host, [head('شارع برلين', 'لتفهمها لما تسمعها. مع رفقاتك فيك تستخدمها، بس مش بمقابلة أو دائرة.', KIT),
    el('div', { class: 'searchbar' }, icon('search'), el('label', { for: 'street-q', class: 'sr' }, 'دوّر بالعامية'), q), el('div', { class: 'check' }, filter, el('label', { for: 'street-f' }, 'مناسب للكل (بلا كلمات للكبار)')), list]);
  draw();
};

/* ---------- ألعاب ---------- */
const ART = /^(der|die|das) (.+)$/;
/** كلمات من محطات الطالب، وإذا لسا قليلة منكمّل من مستواه */
function pool(min = 12): Word[] {
  const done = stations.filter((s) => store.stationDone(s.id)).flatMap((s) => wordsOf(s.id));
  if (done.length >= min) return done;
  return stations.filter((s) => s.level === store.state.level).slice(0, 4).flatMap((s) => wordsOf(s.id));
}
const GAMES = { article: ['der, die, das', 'أي أداة لهالاسم؟'], listen: ['شو سمعت؟', 'اسمع الكلمة واختار معناها'], rain: ['مطر الكلمات', 'اضغط الكلمة الصح قبل ما توقع'], spell: ['اكتب اللي بتسمعه', 'أحسن تدريب للأذن والإملاء'] } as const;
type GameKey = keyof typeof GAMES;

export const gamesView: View = (host) => {
  add(host, [head('ألعاب سريعة', 'دقيقتين بين موقف وموقف. الكلمات من محطاتك.', KIT), el('div', { class: 'tools' }, (Object.keys(GAMES) as GameKey[]).filter((k) => canSpeak || k === 'article' || k === 'rain').map((k) => tile(`#game-${k}`, k === 'rain' ? 'game' : k === 'article' ? 'book' : 'sound', GAMES[k][0], store.state.best[k] !== undefined ? `أحسن نتيجة: ${store.state.best[k]}` : GAMES[k][1])))]);
};
export const gameView: View = (host, id) => {
  if (!(id in GAMES)) { host.append(head('هاللعبة مش موجودة', undefined, ['الألعاب', '#games'])); return; }
  const key = id as GameKey;
  const box = el('div', {});
  host.append(head(GAMES[key][0], GAMES[key][1], ['الألعاب', '#games']), box);
  let clean: void | (() => void);
  const over = (score: number, text: string) => {
    const best = store.best(key, score);
    set(box, el('div', { class: 'arrived' }, el('h2', {}, text), best ? el('p', {}, 'أحسن نتيجة إلك لهلق!') : null, el('div', { class: 'row' }, btn('مرة تانية', begin, { cls: 'primary' }), link('ألعاب تانية', '#games', { cls: 'quiet' }))));
  };
  function quiz(make: (w: Word) => HTMLElement, words: Word[]): void {
    let i = 0;
    let score = 0;
    const show = () => { const w = words[i]; if (!w) { over(score, `${score} من ${words.length}`); return; } set(box, el('span', { class: 'count' }, `${i + 1} من ${words.length}`), make(w)); };
    advance = (ok) => { if (ok) score++; i++; show(); };
    show();
  }
  let advance: (ok: boolean) => void = () => {};
  function begin(): void {
    clean?.();
    const words = shuffle(pool());
    if (key === 'article') {
      const nouns = shuffle((words.filter((w) => ART.test(w.de)).length >= 6 ? words : allWords).filter((w) => ART.test(w.de))).slice(0, 10);
      quiz((w) => { const m = ART.exec(w.de)!; return el('div', {}, el('div', { class: 'ask' }, de(m[2]!, 'big'), el('p', { class: 'ar' }, w.ar)), articleTask(m[1]!, w)); }, nouns);
    } else if (key === 'listen') {
      quiz((w) => { void say(w.de); const others = shuffle(words.filter((x) => x.ar !== w.ar)).slice(0, 2); return el('div', {}, el('div', { class: 'row' }, btn('عيدها', () => { void say(w.de); }, { icon: 'speaker' })), choiceTask('شو معناها؟', [w.ar, ...others.map((x) => x.ar)], 0, (ok) => advance(ok))); }, words.slice(0, 10));
    } else if (key === 'spell') quiz(spellTask, words.filter((w) => w.de.length < 16).slice(0, 8));
    else clean = rain(box, words, over);
  }
  function articleTask(right: string, w: Word): HTMLElement {
    const foot = el('div', { class: 'row' });
    const row = el('div', { class: 'arts', dir: 'ltr' }, ['der', 'die', 'das'].map((a) => el('button', { type: 'button', class: 'art-btn ' + a, lang: 'de', onclick: (e: MouseEvent) => {
      const ok = a === right;
      row.querySelectorAll<HTMLButtonElement>('button').forEach((b) => { b.disabled = true; b.classList.toggle('right', b.textContent === right); });
      if (!ok) { (e.currentTarget as HTMLElement).classList.add('wrong'); store.addError('article', `${a} ${w.de.slice(4)}`, w.de); }
      void say(w.de);
      const n = btn('كمّل', () => advance(ok), { cls: 'primary', icon: 'next' });
      set(foot, w.extra ? el('span', { class: 'sub' }, 'الجمع: ', de(w.extra)) : null, n);
      n.focus({ preventScroll: true });
    } }, a)));
    return el('div', { class: 'task' }, row, foot);
  }
  function spellTask(w: Word): HTMLElement {
    void say(w.de);
    const field = el('input', { id: 'spell', lang: 'de', dir: 'ltr', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'اكتب اللي سمعته' });
    const note = el('div', { 'aria-live': 'polite' });
    let answered = false;
    const submit = el('button', { class: 'btn primary', type: 'submit' }, 'تحقق');
    let ok = false;
    const form = el('form', { class: 'spell', onsubmit: (e: Event) => {
      e.preventDefault();
      if (answered) { advance(ok); return; }
      if (!field.value.trim()) return;
      answered = true;
      const t = fold(field.value);
      ok = t === fold(w.de) || t === fold(w.de.replace(/^(der|die|das) /, ''));
      field.readOnly = true;
      set(note, el('p', { class: 'verdict ' + (ok ? 'ok' : 'no') }, icon(ok ? 'check' : 'x'), de(w.de), ' = ', w.ar));
      submit.textContent = 'كمّل';
      submit.focus();
    } }, field, submit);
    const keys = el('div', { class: 'row tight', dir: 'ltr' }, ['ä', 'ö', 'ü', 'ß'].map((c) => el('button', { type: 'button', class: 'tile small', 'aria-label': `حرف ${c}`, onmousedown: (e: Event) => e.preventDefault(), onclick: () => { if (answered) return; field.setRangeText(c, field.selectionStart ?? field.value.length, field.selectionEnd ?? field.value.length, 'end'); field.focus(); } }, c)));
    return el('div', { class: 'task' }, el('div', { class: 'row' }, btn('عيدها', () => { void say(w.de); }, { icon: 'speaker' }), btn('أبطأ', () => { void say(w.de, 'slow'); }, { icon: 'slow' })), form, keys, note);
  }
  begin();
  return () => clean?.();
};

/** كلمات عم توقع: الطالب بيضغط الألماني اللي بيطابق المعنى. 45 ثانية وتلات فرص. */
function rain(box: HTMLElement, words: Word[], over: (score: number, text: string) => void): () => void {
  const TIME = 45;
  let raf = 0; let last = 0; let time = 0; let since = 9; let lives = 3; let score = 0; let gap = 0;
  let target = pick(words);
  const field = el('div', { class: 'rain', dir: 'ltr' });
  const hud = el('div', { class: 'hud' });
  const goal = el('p', { class: 'goal', 'aria-live': 'polite' });
  const items: { w: Word; node: HTMLButtonElement; y: number; v: number; dead: boolean }[] = [];
  const paint = () => set(hud, el('span', {}, `النقاط ${score}`), el('span', {}, `الفرص ${lives}`), el('span', {}, `${Math.max(0, Math.ceil(TIME - time))} ثانية`));
  const aim = () => { const prev = target; do { target = pick(words); } while (target.id === prev.id && words.length > 1); gap = 0; set(goal, 'وين ', el('b', {}, target.ar), '؟'); };
  const kill = (it: (typeof items)[number], cls: string) => { it.dead = true; it.node.disabled = true; it.node.classList.add(cls); setTimeout(() => it.node.remove(), 250); };
  const lose = () => { lives--; field.classList.add('hit'); setTimeout(() => field.classList.remove('hit'), 250); };
  function spawn(): void {
    const on = items.some((i) => !i.dead && i.w.id === target.id);
    const w = !on && (gap >= 2 || Math.random() < 0.45) ? target : pick(words);
    gap = w.id === target.id ? 0 : gap + 1;
    const node = el('button', { type: 'button', class: 'drop', lang: 'de' }, w.de);
    field.append(node);
    const it = { w, node, y: -44, v: (field.clientHeight + 44) / Math.max(3.4, 6.5 - score * 0.15), dead: false };
    node.style.left = Math.random() * Math.max(0, field.clientWidth - node.offsetWidth) + 'px';
    node.style.transform = `translateY(${it.y}px)`;
    node.onclick = () => {
      if (it.dead) return;
      if (w.id === target.id) { score++; void say(w.de); items.filter((i) => i.w.id === w.id && !i.dead).forEach((i) => kill(i, 'ok')); aim(); } else { lose(); kill(it, 'no'); }
      paint();
    };
    items.push(it);
  }
  function tick(ts: number): void {
    raf = requestAnimationFrame(tick);
    if (document.hidden || !last) { last = document.hidden ? 0 : ts; return; }
    const dt = Math.min(0.05, (ts - last) / 1000);
    last = ts; time += dt; since += dt;
    if (since > (reducedMotion() ? 2 : 1.3)) { since = 0; spawn(); }
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i]!;
      if (it.dead) { items.splice(i, 1); continue; }
      it.y += it.v * dt;
      it.node.style.transform = `translateY(${it.y.toFixed(1)}px)`;
      if (it.y > field.clientHeight) { it.node.remove(); items.splice(i, 1); if (it.w.id === target.id) lose(); }
    }
    paint();
    if (lives <= 0 || time >= TIME) { cancelAnimationFrame(raf); over(score, lives > 0 ? `خلص الوقت: ${score} نقاط` : `خلصت الفرص: ${score} نقاط`); }
  }
  set(box, hud, goal, field);
  paint(); aim();
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

