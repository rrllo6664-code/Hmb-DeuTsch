import { P, say, store, type View } from '../app';
import { sceneCasts } from '../content/casts';
import { PLACES, REASONS, scenes } from '../content/scenes';
import type { Phrase, Scene, StuckReason } from '../content/types';
import { findScenes } from '../core/find-scene';
import { canSpeak, clipUrl, useCast } from '../core/speech';
import { createStage } from '../stage/stage';
import { LEVELS } from '../content/types';
import { shuffle } from '../core/text';
import { add, btn, de, el, link, reducedMotion, set, type Child } from '../ui/dom';
import { icon } from '../ui/icons';
import { audio, head, phraseRow, speakTask, type SpeakResult } from '../ui/parts';

/** اللي كتبه الطالب، بينتقل من صفحة البحث للمشهد. بيضل على جهازه. */
const draft: { story: string; reason: StuckReason | null; place: string } = { story: '', reason: null, place: '' };

const GRADES = [
  { name: 'هادي', text: 'صوت عادي، والكتابة قدامك، ومعك مساعدة.' },
  { name: 'عادي', text: 'بلا كتابة. إذا ما فهمت، بتقدر تكشفها.' },
  { name: 'متل الحياة', text: 'سريع، وبحكي الشارع، وبلا مساعدة.' },
] as const;
const stars = (count: number): HTMLElement => el('span', { class: 'stars', role: 'img', 'aria-label': `${count} من 3 درجات` },
  [1, 2, 3].map((i) => el('span', { class: i <= count ? 'on' : '', 'aria-hidden': 'true' }, '★')));

function sceneItem(s: Scene): HTMLElement {
  const won = store.state.scenes[s.id]?.won;
  return el('a', { class: 'scene-item' + (won ? ' won' : ''), href: `#scene-${s.id}` },
    el('span', { class: `badge ${s.level}` }, s.level),
    el('span', { class: 'grow' }, el('b', {}, s.title), el('span', { class: 'sub' }, s.story)),
    won ? stars(store.state.scenes[s.id]!.stars) : icon('next'));
}

export const replayView: View = (host) => {
  const results = el('div', { class: 'results', 'aria-live': 'polite' });
  const story = el('textarea', { id: 'story', rows: 3, maxlength: 600, placeholder: 'مثلًا: كنت بالصيدلية، سألتني شي ما فهمته، فقلت Ja وطلعت…' });
  story.value = draft.story;
  const chips = (items: readonly (readonly [string, string])[], get: () => string | null, put: (k: string) => void, label: string) =>
    el('div', { class: 'chips', role: 'group', 'aria-label': label }, items.map(([k, name]) => el('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(get() === k), 'data-k': k, onclick: (e: MouseEvent) => {
        put(get() === k ? '' : k);
        (e.currentTarget as HTMLElement).parentElement!.querySelectorAll<HTMLElement>('.chip-btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === get())));
        find();
      },
    }, name)));

  function find(): void {
    draft.story = story.value.trim();
    const matched = findScenes(draft.story, draft.place || undefined);
    const inPlace = draft.place ? scenes.filter((s) => s.place === draft.place) : [];
    const list = [...new Set([...matched, ...inPlace])].slice(0, 5);
    if (list.length) {
      set(results, el('h2', {}, matched.length ? 'أقرب مشاهد لقصتك' : 'مشاهد من نفس المكان'), list.map(sceneItem));
    } else if (draft.story.length > 8) {
      set(results, el('h2', {}, 'ما لقيت مشهد متل قصتك تمامًا'),
        el('p', { class: 'sub' }, 'اختار مكان من فوق، أو تدرّب على جملة النجاة اللي كانت بتنفعك وقتها:'),
        REASONS[draft.reason ?? 'understand'].rescue.map((r) => phraseRow(r)));
    } else set(results);
  }
  let t = 0;
  story.addEventListener('input', () => { clearTimeout(t); t = window.setTimeout(find, 250); });

  const won = scenes.filter((s) => store.state.scenes[s.id]?.won);
  add(host, [
    el('section', { class: 'stage' }, el('div', { class: 'stage-in' },
      el('h1', { tabindex: '-1' }, 'وين سكتت آخر مرة؟'),
      el('p', {}, 'كلنا رجعنا عالبيت وقلنا «كان لازم قول كذا». احكي شو صار، ومنرجّع المشهد لحد ما تربحه.'),
      el('label', { for: 'story', class: 'sr' }, 'شو صار معك؟'), story,
      el('p', { class: 'fine' }, icon('lock'), 'قصتك بتضل على جهازك، وما بتنبعت لحدا.'))),
    el('h2', {}, 'وين كنت؟'), chips(PLACES, () => draft.place, (k) => { draft.place = k; }, 'المكان'),
    el('h2', {}, 'شو صار معك بالضبط؟'), chips(Object.entries(REASONS).map(([k, r]) => [k, r.name] as const), () => draft.reason, (k) => { draft.reason = (k || null) as StuckReason | null; }, 'السبب'),
    results,
    won.length ? el('section', {}, el('h2', {}, `مشاهد ربحتها (${won.length} من ${scenes.length})`), won.map(sceneItem)) : null,
    el('details', { class: 'fold' }, el('summary', {}, `كل المشاهد (${scenes.length})`),
      LEVELS.map((l) => scenes.filter((s) => s.level === l && !won.includes(s)).map(sceneItem))),
  ]);
  find();
  return () => clearTimeout(t);
};

export const sceneView: View = (host, id) => {
  const s = scenes.find((x) => x.id === id);
  if (!s) { host.append(head('هالمشهد مش موجود', undefined, ['أعِد المشهد', '#replay'])); return; }
  let alive = true;
  let reason: StuckReason = draft.reason ?? store.state.scenes[s.id]?.reason ?? 'understand';
  const note = draft.story || store.state.scenes[s.id]?.note || '';
  const line = P(s.line);
  const body = el('div', { class: 'scene' });
  /* مشهد مرسوم: الشخص بيحكي بصوت مناسب إله، وجواب الطالب بصوت غيره */
  const teacher = store.state.settings.voice;
  const castFor = (npc: 'anna' | 'paul') => ({ npc, me: teacher === npc ? (npc === 'anna' ? 'lena' : 'anna') : teacher } as const);
  const cast = sceneCasts[s.id];
  const show = cast ? createStage(cast) : null;
  if (cast) useCast(castFor(cast.voice));
  add(host, [head(s.title, undefined, ['أعِد المشهد', '#replay']), show?.el, body]);
  if (show) {
    host.classList.add('acted');
    show.prepare([s.line, ...s.rounds.map((r) => r.line)].flatMap((p) => [p[0], p[2]]).flatMap((t) => (t && clipUrl(t)) || []));
  }
  /** لحظة لتبيّن ردة فعل الشخص قبل ما يكمّل الحديث */
  const beat = (ms: number, then: () => void) => { if (show && !reducedMotion()) window.setTimeout(() => { if (alive) then(); }, ms); else then(); };

  /* 1) المشهد متل ما صار: صوت سريع بلا كتابة */
  function relive(): void {
    show?.mood('idle');
    const text = el('div', { hidden: canSpeak }, de(line[0], 'big'));
    const tools = el('div', { class: 'row' });
    const fast = () => { void say(s!.line[0], 'fast'); };
    set(tools,
      canSpeak ? btn('شغّل المشهد', (e) => { fast(); (e.currentTarget as HTMLElement).lastChild!.textContent = 'مرة تانية'; more.hidden = false; }, { cls: 'primary big', icon: 'play' }) : null);
    const more = el('div', { class: 'row', hidden: canSpeak },
      canSpeak ? btn('أبطأ', () => { void say(s!.line[0], 'slow'); }, { icon: 'slow' }) : null,
      canSpeak ? btn('فرجيني الكتابة', () => { text.hidden = false; }, { cls: 'quiet' }) : null,
      btn('شو كنت بتقول؟', decide, { cls: 'primary', icon: 'next' }));
    set(body, el('span', { class: 'act' }, 'المشهد متل ما صار'),
      el('blockquote', {}, note || s!.story),
      el('p', { class: 'cue' }, canSpeak ? 'اسمعها بنفس السرعة. وين بتضيع منك؟' : 'هاي الجملة اللي سمعتها:'), text, tools, more);
  }

  /* 2) لحظة القرار: كل جواب إله نتيجة */
  /** «Ja, ja» إلها نتيجة بتنشاف قدامك */
  function react(): void {
    if (!show || !cast) return;
    if (cast.act === 'helper') {
      show.mood('write');
      show.ink(true);
      beat(1500, () => { show.colleague(true); show.mood('puzzled'); });
    } else if (cast.act === 'leave') show.leave(true); else show.mood(cast.act);
  }
  function decide(): void {
    const rescue = P(REASONS.understand.rescue[0]!);
    const out = el('div', { 'aria-live': 'polite' });
    show?.mood('listen');
    const end = (title: string, text: Child, good: boolean) => {
      choices.querySelectorAll<HTMLButtonElement>('button').forEach((b) => { b.disabled = true; });
      set(out, el('div', { class: `outcome ${good ? 'good' : 'bad'}` }, el('b', {}, title), el('p', {}, text)),
        el('div', { class: 'row' }, btn(good ? 'خلينا نفككها' : 'رجّعني، بدي أفهمها', understand, { cls: 'primary', icon: good ? 'next' : 'replay' })));
      out.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    const choices = el('div', { class: 'options' },
      el('button', { type: 'button', class: 'option', onclick: () => { react(); end('هيك صار:', s!.oops, false); } }, de('Ja, ja.')),
      el('button', { type: 'button', class: 'option', onclick: () => { show?.mood('puzzled'); end('هيك صار:', 'صار سكوت طويل. الشخص التاني ما عرف إذا سمعته ولا لأ، فحكى مع غيرك أو أعاد بسرعة أكبر.', false); } }, 'بسكت وببتسم'),
      el('button', {
        type: 'button', class: 'option', onclick: () => {
          show?.mood('happy');
          end('أحسن جواب إذا ما فهمت:', 'الشخص وقّف وأعادها أبطأ. جملة وحدة، ورجع الحديث لإيدك.', true);
          void say(REASONS.understand.rescue[0]![0], 'normal', 1).then((r) => { if (alive && r === 'played') void say(s!.line[0], 'slow'); });
        },
      }, de(rescue[0]), el('span', { class: 'ar' }, rescue[1])));
    set(body, el('span', { class: 'act' }, 'لحظة القرار'), el('h2', {}, 'سمعتها وما فهمت كلشي. شو بتعمل؟'), choices, out);
    window.scrollTo({ top: 0 });
  }

  /* 3) شو كان عم يقول */
  function understand(): void {
    show?.leave(false);
    show?.colleague(false);
    show?.ink(false);
    show?.mood('idle');
    set(body, el('span', { class: 'act' }, 'شو كان عم يقول؟'), de(line[0], 'big'), audio([s!.line[0], s!.line[1]]),
      el('div', { class: 'parts', lang: 'de', dir: 'ltr' }, s!.parts.map((p) => el('button', { type: 'button', class: 'part', onclick: () => { void say(p[0], 'slow'); } }, el('b', {}, p[0]), el('span', { lang: 'ar', dir: 'rtl' }, p[1])))),
      el('p', { class: 'key' }, 'ما بدك تلقط كل الكلمات. هاي بتكفي: ', de(s!.key)),
      s!.line[2] ? el('div', { class: 'phrase' }, el('span', { class: 'phrase-text' }, el('span', { class: 'sub' }, 'وكتير ناس بيقولوها هيك:'), de(line[2] ?? '', 'line')), audio([s!.line[2], s!.line[1]])) : null,
      el('div', { class: 'row' }, btn('هلق فهمت. شو كنت بقول؟', answer, { cls: 'primary', icon: 'next' })));
  }

  /* 4) الجواب، وجملة النجاة حسب السبب */
  function answer(): void {
    const slot = el('div', {});
    const drawReason = () => {
      const r = REASONS[reason];
      set(slot, el('div', { class: 'chips', role: 'group', 'aria-label': 'شو صار معك' }, Object.entries(REASONS).map(([k, x]) =>
        el('button', { type: 'button', class: 'chip-btn', 'aria-pressed': String(k === reason), onclick: () => { reason = k as StuckReason; drawReason(); } }, x.name))),
      el('p', {}, r.advice), r.rescue.map((p) => phraseRow(p, 1)));
    };
    drawReason();
    set(body, el('span', { class: 'act' }, 'شو كنت بتقدر تقول'),
      el('h2', {}, 'أجوبة بتزبط'), s!.replies.map((p) => phraseRow(p, 1)),
      el('h2', {}, 'وإذا رجعت علقت'), slot,
      el('div', { class: 'row' }, btn('حفظتهن. شو ممكن يسألني كمان؟', () => rehearse(0), { cls: 'primary', icon: 'next' })));
    window.scrollTo({ top: 0 });
  }

  /* 5) البروفة: كل سؤال ممكن يجي بعدها، مع جوابه. ما منسأل شي ما شافه الطالب. */
  function rehearse(i: number): void {
    show?.mood('listen');
    const r = s!.rounds[i];
    if (!r) { choose(); return; }
    const go = btn('عدت الجواب، اللي بعده', () => { store.spoke(); rehearse(i + 1); }, { cls: 'primary', icon: 'next' });
    set(body, el('span', { class: 'act' }, 'بروفة قبل المشهد'), el('p', { class: 'sub' }, 'هالأسئلة ممكن تجي بعد السؤال الأول. اسمع السؤال، وعيد الجواب بصوت عالي.'),
      el('span', { class: 'count' }, `${i + 1} من ${s!.rounds.length}`),
      el('div', { class: 'bubble' }, de(P(r.line)[0], 'line'), el('span', { class: 'ar' }, P(r.line)[1]), el('span', { class: 'bubble-tools' }, audio(r.line))),
      el('div', { class: 'bubble me' }, de(P(r.reply)[0], 'line'), el('span', { class: 'ar' }, P(r.reply)[1]), el('span', { class: 'bubble-tools' }, audio(r.reply, 1))),
      el('div', { class: 'row' }, go));
    window.scrollTo({ top: 0 });
    void say(r.line[0]).then((x) => { if (alive && go.isConnected && x === 'played') void say(r.reply[0], 'normal', 1); });
  }

  /* 6) الدرجة: بتنفتح الأصعب لما تربح اللي قبلها */
  function choose(): void {
    if (cast) { useCast(castFor(cast.voice)); show?.swap('npc'); }
    show?.bag(false);
    show?.mood('happy');
    const best = store.state.scenes[s!.id]?.stars ?? 0;
    set(body, el('span', { class: 'act' }, 'جاهز؟'), el('h2', {}, 'كيف بدك المشهد؟'),
      el('div', { class: 'grades' }, GRADES.map((g, i) => el('button', { type: 'button', class: 'option grade', disabled: i > best, onclick: () => battle(i + 1) },
        el('b', {}, g.name, i > best ? ' ' : null, i > best ? icon('lock') : null), el('span', { class: 'sub' }, i > best ? `بتنفتح لما تربح «${GRADES[i - 1]!.name}»` : g.text)))),
      best ? el('div', { class: 'row' }, btn('بدّل الأدوار: إنت الشخص التاني', () => swapRoles(0), { icon: 'users' })) : null);
    window.scrollTo({ top: 0 });
  }

  /* تسجيلات الطالب: أول محاولة وآخر محاولة. بالذاكرة بس. */
  let first = '';
  let last = '';
  const dropClips = () => { [first, last].forEach((c) => c && URL.revokeObjectURL(c)); first = last = ''; };
  const keep = (clip: string) => { if (!first) first = clip; else { if (last) URL.revokeObjectURL(last); last = clip; } };

  /* 7) المشهد نفسه: السؤال الأول وبعده أسئلة قريبة، لحد ما ترد عليهن كلهن */
  function battle(grade: number): void {
    interface Round { line: Phrase; replies: Phrase[]; tries: number; title: string }
    const street = (p: Phrase): Phrase => (grade === 3 && p[2] ? [p[2], p[1]] : p);
    const queue: Round[] = [
      { line: street(s!.line), replies: s!.replies, tries: 0, title: 'المشهد من أول وجديد' },
      ...(grade === 1 ? s!.rounds : shuffle(s!.rounds)).map((r) => ({ line: street(r.line), replies: [r.reply], tries: 0, title: 'والحديث كمّل' })),
    ];
    const total = queue.length;
    let wonRounds = 0;
    dropClips();
    if (cast) { useCast(castFor(cast.voice)); show?.swap('npc'); }
    show?.bag(false);
    const waiting = grade === 3 ? 'hurry' : 'listen';
    function round(): void {
      if (!alive) return;
      const r = queue.shift();
      if (!r) { victory(grade); return; }
      const open = grade === 1 || !canSpeak;
      const ar = el('p', { class: 'ar', hidden: grade !== 1 }, P(r.line)[1]);
      const written = el('div', { hidden: !open }, de(P(r.line)[0], 'line'));
      const talk = el('div', {});
      set(body, el('span', { class: 'act' }, r.title, ' · ', GRADES[grade - 1]!.name),
        el('div', { class: 'pips', role: 'img', 'aria-label': `ربحت ${wonRounds} من ${total}` }, Array.from({ length: total }, (_, i) => el('i', { class: i < wonRounds ? 'on' : '' }))),
        el('div', { class: 'bubble' }, el('span', { class: 'waves' }, icon('sound'), icon('sound')), written, ar,
          el('span', { class: 'bubble-tools' }, audio([r.line[0], r.line[1]]),
            grade === 2 || (grade === 3 && r.tries) ? btn('ما فهمت', (e) => { written.hidden = false; ar.hidden = false; (e.currentTarget as HTMLElement).remove(); }, { cls: 'quiet small' }) : null)),
        talk);
      const ask = () => {
        if (!alive || !talk.isConnected) return;
        show?.mood(waiting);
        set(talk, speakTask({
          goal: r.tries ? 'رجعلك نفس السؤال. رد عليه.' : 'رد عليه!', models: r.replies, seconds: grade === 3 ? 4 : grade === 2 ? 6 : 8,
          decoys: [s!.rounds.find((x) => x.reply !== r.replies[0])!.reply[0]], hard: grade === 3 && !r.tries, keep,
          done: (res: SpeakResult) => {
            if (res === 'miss') { r.tries++; queue.splice(Math.min(1, queue.length), 0, r); } else wonRounds++;
            show?.mood(res === 'miss' ? 'puzzled' : 'happy');
            set(talk);
            beat(res === 'miss' ? 1100 : 900, round);
          },
        }));
        if (show) talk.firstElementChild?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
      void say(r.line[0], grade === 3 && !r.tries ? 'fast' : 'normal').then(ask);
    }
    round();
  }

  function victory(grade: number): void {
    show?.mood('wave');
    beat(2600, () => show?.mood('happy'));
    show?.bag(true);
    store.winScene(s!.id, reason, note, grade);
    draft.story = '';
    draft.reason = null;
    draft.place = '';
    const more = GRADES[grade];
    set(body, el('div', { class: 'arrived' }, stars(grade), el('h2', { class: 'won-title' }, 'المشهد صار إلك'),
      el('p', {}, 'المرة الجاية رح تسمع ', de(line[0]), ' وتعرف شو تقول.'),
      first && last ? el('div', { class: 'compare both' }, el('b', {}, 'اسمع الفرق'), el('span', {}, 'أول مرة:'), el('audio', { controls: true, src: first }), el('span', {}, 'آخر مرة:'), el('audio', { controls: true, src: last }),
        el('span', { class: 'sub' }, 'التسجيلات بتنمحى لما تطلع من هون.')) : null,
      el('p', { class: 'sub' }, 'منرجّعلك ياه بعد كم يوم لنتأكد إنه ثبت.'),
      el('div', { class: 'row' }, more ? btn(`أصعب: ${more.name}`, () => battle(grade + 1), { cls: 'primary', icon: 'replay' }) : null,
        btn('بدّل الأدوار', () => swapRoles(0), { icon: 'users' }), link('مشهد تاني', '#replay', { cls: more ? '' : 'primary' }), link('اليوم', '#today', { cls: 'quiet' }))));
    window.scrollTo({ top: 0 });
  }

  /* 8) تبديل الأدوار: إنت بتسأل، والتاني بيجاوب. اللي بيقول السؤال بصوته، ما بيخاف منه. */
  function swapRoles(i: number): void {
    if (show && i === 0) {
      show.bag(false);
      show.swap('customer');
      useCast(cast!.voice === 'anna' ? { npc: 'anna', me: 'paul' } : { npc: 'paul', me: 'anna' });
    }
    show?.mood('listen');
    const all = [{ line: s!.line, reply: s!.replies[0]! }, ...s!.rounds];
    const r = all[i];
    if (!r) {
      set(body, el('div', { class: 'arrived' }, el('h2', { class: 'won-title' }, 'هلق بتعرف المشهد من الطرفين'),
        el('div', { class: 'row' }, btn('ارجع عالمشهد', choose, { cls: 'primary', icon: 'replay' }), link('مشهد تاني', '#replay', {}))));
      return;
    }
    const talk = el('div', {});
    set(body, el('span', { class: 'act' }, 'إنت الشخص التاني'), el('span', { class: 'count' }, `${i + 1} من ${all.length}`), talk);
    set(talk, speakTask({
      goal: ['اسأله: ', P(r.line)[1]], models: [[r.line[0], r.line[1]]], seconds: 8, decoys: [all[(i + 1) % all.length]!.line[0]],
      done: () => {
        const go = btn('كمّل', () => swapRoles(i + 1), { cls: 'primary', icon: 'next' });
        set(talk, el('div', { class: 'bubble me' }, de(P(r.line)[0], 'line')),
          el('div', { class: 'bubble' }, de(P(r.reply)[0], 'line'), el('span', { class: 'ar' }, P(r.reply)[1]), el('span', { class: 'bubble-tools' }, audio(r.reply, 1))),
          el('div', { class: 'row' }, go));
        void say(r.reply[0], 'normal', 1);
      },
    }));
    window.scrollTo({ top: 0 });
  }

  relive();
  return () => { alive = false; show?.stop(); useCast(null); host.classList.remove('acted'); dropClips(); };
};
