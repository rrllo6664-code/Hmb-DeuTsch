import { P, say, store, type View } from '../app';
import { PLACES, REASONS, scenes } from '../content/scenes';
import type { Phrase, Scene, StuckReason } from '../content/types';
import { findScenes } from '../core/find-scene';
import { canSpeak } from '../core/speech';
import { LEVELS } from '../content/types';
import { shuffle } from '../core/text';
import { add, btn, de, el, link, set } from '../ui/dom';
import { icon } from '../ui/icons';
import { audio, head, phraseRow, speakTask, type SpeakResult } from '../ui/parts';

/** اللي كتبه الطالب، بينتقل من صفحة البحث للمشهد. بيضل على جهازه. */
const draft: { story: string; reason: StuckReason | null; place: string } = { story: '', reason: null, place: '' };

function sceneItem(s: Scene): HTMLElement {
  const won = store.state.scenes[s.id]?.won;
  return el('a', { class: 'scene-item' + (won ? ' won' : ''), href: `#scene-${s.id}` },
    el('span', { class: `badge ${s.level}` }, s.level),
    el('span', { class: 'grow' }, el('b', {}, s.title), el('span', { class: 'sub' }, s.story)),
    won ? el('span', { class: 'chip ok' }, icon('check'), 'ربحتها') : icon('next'));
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
  add(host, [head(s.title, undefined, ['أعِد المشهد', '#replay']), body]);

  /* 1) المشهد متل ما صار: صوت سريع بلا كتابة */
  function relive(): void {
    const text = el('div', { hidden: canSpeak }, de(line[0], 'big'));
    const tools = el('div', { class: 'row' });
    const fast = () => { void say(s!.line[0], 'fast'); };
    set(tools,
      canSpeak ? btn('شغّل المشهد', (e) => { fast(); (e.currentTarget as HTMLElement).lastChild!.textContent = 'مرة تانية'; more.hidden = false; }, { cls: 'primary big', icon: 'play' }) : null);
    const more = el('div', { class: 'row', hidden: canSpeak },
      canSpeak ? btn('أبطأ', () => { void say(s!.line[0], 'slow'); }, { icon: 'slow' }) : null,
      canSpeak ? btn('فرجيني الكتابة', () => { text.hidden = false; }, { cls: 'quiet' }) : null,
      btn('خلينا نفككها', understand, { cls: 'primary', icon: 'next' }));
    set(body, el('span', { class: 'act' }, 'المشهد متل ما صار'),
      el('blockquote', {}, note || s!.story),
      el('p', { class: 'cue' }, canSpeak ? 'اسمعها بنفس السرعة. وين بتضيع منك؟' : 'هاي الجملة اللي سمعتها:'), text, tools, more);
  }

  /* 2) شو كان عم يقول */
  function understand(): void {
    set(body, el('span', { class: 'act' }, 'شو كان عم يقول؟'), de(line[0], 'big'), audio([s!.line[0], s!.line[1]]),
      el('div', { class: 'parts', lang: 'de', dir: 'ltr' }, s!.parts.map((p) => el('button', { type: 'button', class: 'part', onclick: () => { void say(p[0], 'slow'); } }, el('b', {}, p[0]), el('span', { lang: 'ar', dir: 'rtl' }, p[1])))),
      el('p', { class: 'key' }, 'ما بدك تلقط كل الكلمات. هاي بتكفي: ', de(s!.key)),
      s!.line[2] ? el('div', { class: 'phrase' }, el('span', { class: 'phrase-text' }, el('span', { class: 'sub' }, 'وكتير ناس بيقولوها هيك:'), de(line[2] ?? '', 'line')), audio([s!.line[2], s!.line[1]])) : null,
      el('div', { class: 'row' }, btn('هلق فهمت. شو كنت بقول؟', answer, { cls: 'primary', icon: 'next' })));
  }

  /* 3) الجواب، وجملة النجاة حسب السبب */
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
      el('div', { class: 'row' }, btn('جاهز. رجّعني عالمشهد', battle, { cls: 'primary big', icon: 'replay' })));
    window.scrollTo({ top: 0 });
  }

  /* 4) الإعادة: نفس الموقف وبعده أسئلة قريبة، لحد ما ترد عليهن كلهن */
  function battle(): void {
    interface Round { line: Phrase; replies: Phrase[]; tries: number; title: string }
    const queue: Round[] = [
      { line: s!.line, replies: s!.replies, tries: 0, title: 'المشهد من أول وجديد' },
      ...shuffle(s!.rounds).map((r) => ({ line: r.line, replies: [r.reply], tries: 0, title: 'وهلق سؤال ما توقعته' })),
      /* آخر جولة: نفس السؤال متل ما بينقال بالشارع */
      ...(s!.line[2] ? [{ line: [s!.line[2], s!.line[1]] as Phrase, replies: s!.replies, tries: 0, title: 'نفس السؤال، بس بحكي الشارع' }] : []),
    ];
    const total = queue.length;
    let wonRounds = 0;
    function round(): void {
      if (!alive) return;
      const r = queue.shift();
      if (!r) { victory(); return; }
      const ar = el('p', { class: 'ar', hidden: true }, P(r.line)[1]);
      const written = el('div', { hidden: canSpeak }, de(P(r.line)[0], 'line'));
      const talk = el('div', {});
      set(body, el('span', { class: 'act' }, r.title),
        el('div', { class: 'pips', role: 'img', 'aria-label': `ربحت ${wonRounds} من ${total}` }, Array.from({ length: total }, (_, i) => el('i', { class: i < wonRounds ? 'on' : '' }))),
        el('div', { class: 'bubble' }, el('span', { class: 'waves' }, icon('sound'), icon('sound')), written, ar,
          el('span', { class: 'bubble-tools' }, audio([r.line[0], r.line[1]]),
            btn('ما فهمت', (e) => { written.hidden = false; ar.hidden = false; (e.currentTarget as HTMLElement).remove(); }, { cls: 'quiet small' }))),
        talk);
      const ask = () => {
        if (!alive || !talk.isConnected) return;
        set(talk, speakTask({
          goal: r.tries ? 'رجعلك نفس السؤال. رد عليه.' : 'رد عليه!', models: r.replies, seconds: 5,
          decoys: [s!.rounds.find((x) => x.line !== r.line)!.reply[0]],
          done: (res: SpeakResult) => {
            if (res === 'miss') { r.tries++; queue.splice(Math.min(1, queue.length), 0, r); } else wonRounds++;
            round();
          },
        }));
      };
      void say(r.line[0], r.tries ? 'normal' : 'fast').then(ask);
    }
    round();
  }

  function victory(): void {
    store.winScene(s!.id, reason, note);
    draft.story = '';
    draft.reason = null;
    draft.place = '';
    set(body, el('div', { class: 'arrived' }, el('h2', { class: 'won-title' }, 'المشهد صار إلك'),
      el('p', {}, 'المرة الجاية رح تسمع ', de(line[0]), ' وتعرف شو تقول.'),
      el('p', { class: 'sub' }, 'منرجّعلك ياه بعد كم يوم لنتأكد إنه ثبت.'),
      el('div', { class: 'row' }, link('مشهد تاني', '#replay', { cls: 'primary', icon: 'replay' }), link('اليوم', '#today', {}))));
    window.scrollTo({ top: 0 });
  }

  relive();
  return () => { alive = false; };
};
