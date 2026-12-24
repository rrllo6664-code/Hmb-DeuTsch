import { A, D, P, say, store, type Pace } from '../app';
import { ERROR_NAMES } from '../content';
import type { ErrorTag, Phrase, TrainStep, WrongAnswer } from '../content/types';
import { canRecognize, canRecord, canSpeak, recognize, record, stopSpeaking, type Recording } from '../core/speech';
import { shuffle, similarity } from '../core/text';
import { capitalize, checkTrain, parseTrain, tileText, trainText, type Wagon } from '../core/train';
import { add, btn, de, el, iconBtn, set, toast, type Child } from './dom';
import { icon } from './icons';

/* ---------- الصوت ---------- */
/** أزرار: عادي، بطيء، ومتل الشارع إذا في صيغة محكية */
export function audio(p: Phrase, voice = 0): Child {
  if (!canSpeak) return null;
  const b = (name: string, label: string, text: string, pace: Pace) => iconBtn(name, label, () => { void say(text, pace, voice); });
  return el('span', { class: 'audio' },
    b('speaker', 'اسمعها', p[0], 'normal'),
    b('slow', 'اسمعها ببطء', p[0], 'slow'),
    p[2] ? b('bolt', 'متل ما بتنحكى بالشارع', p[2], 'fast') : null);
}

/** جملة كاملة: ألماني، عربي، وصيغة الشارع */
export function phraseRow(raw: Phrase, voice = 0): HTMLElement {
  const p = P(raw);
  return el('div', { class: 'phrase' },
    el('div', { class: 'phrase-text' }, de(p[0], 'line'), el('span', { class: 'ar' }, p[1]),
      p[2] ? el('span', { class: 'fast' }, 'بالحكي: ', de(p[2])) : null),
    audio(raw, voice));
}

/* ---------- القطار ---------- */
export function wagon(w: Wagon, text: string, i: number): HTMLElement {
  return el('span', { class: `wagon ${w.kind}`, style: `--i:${i}` }, el('span', { class: 'window' }, text));
}
export function trainView(step: TrainStep): HTMLElement {
  return el('div', { class: 'train', lang: 'de', dir: 'ltr', role: 'img', 'aria-label': D(trainText(step.de)) },
    parseTrain(D(step.de)).map((w, i) => wagon(w, w.text, i)));
}

export function trainTask(raw: TrainStep, done: (ok: boolean) => void): HTMLElement {
  const step: TrainStep = { de: D(raw.de), ar: A(raw.ar), alt: raw.alt?.map(D) };
  const right = trainText(step.de);
  const tiles = parseTrain(step.de).map((w, i) => ({ ...w, text: tileText(w, i), id: i }));
  let order = shuffle(tiles);
  if (order.every((t, i) => t.id === i)) order = [...order.slice(1), order[0]!];
  const placed: typeof tiles = [];
  let firstTry = true;
  let solved = false;

  const track = el('div', { class: 'train build', lang: 'de', dir: 'ltr', 'aria-label': 'القطار' });
  const yard = el('div', { class: 'yard', lang: 'de', dir: 'ltr', 'aria-label': 'العربات' });
  const note = el('div', { class: 'note-slot', 'aria-live': 'polite' });
  const actions = el('div', { class: 'row' });

  function draw(focusId?: number): void {
    set(track, placed.length
      ? placed.map((t, i) => el('button', { type: 'button', class: `wagon ${solved ? t.kind : 'plain'}`, disabled: solved, 'aria-label': `شيل ${t.text}`, onclick: () => { placed.splice(i, 1); draw(t.id); } },
        el('span', { class: 'window' }, i === 0 ? capitalize(t.text) : t.text)))
      : el('span', { class: 'hint', dir: 'rtl', lang: 'ar' }, 'اضغط العربات بالترتيب'));
    set(yard, order.map((t) => {
      const used = placed.includes(t);
      return el('button', { type: 'button', class: 'tile', 'data-id': t.id, disabled: used, onclick: () => { placed.push(t); set(note); draw(); } }, t.text);
    }));
    if (focusId !== undefined) yard.querySelector<HTMLElement>(`[data-id="${focusId}"]`)?.focus();
    if (!solved && placed.length === tiles.length) check();
  }
  function check(): void {
    const res = checkTrain(step, placed.map((t) => t.text));
    if (res.ok) {
      solved = true;
      draw();
      const alt = raw.alt?.find((a) => D(trainText(a)).toLowerCase().startsWith(placed.map((t) => t.text).join(' ').toLowerCase()));
      void say(alt ? capitalize(trainText(alt)) : trainText(raw.de));
      set(note, res.usual ? el('div', {}, el('p', { class: 'verdict ok' }, icon('check'), el('span', {}, 'الفعل بمكانه، وهالترتيب ممكن.')), el('p', { class: 'cue' }, 'بس الأشيع: ', el('b', {}, de(D(res.usual))))) : el('p', { class: 'verdict ok' }, icon('check'), firstTry ? 'تمام! اقراها هلق بصوت عالي.' : 'هيك صح. اقراها بصوت عالي.'));
      yard.hidden = true;
      const next = btn('كمّل', () => done(firstTry), { cls: 'primary', icon: 'next' });
      set(actions, next);
      next.focus({ preventScroll: true });
      return;
    }
    if (firstTry) store.addError(res.tag, capitalize(placed.map((t) => t.text).join(' ')), right);
    firstTry = false;
    set(note, el('p', { class: 'verdict no' }, icon('x'), el('span', {}, res.hint)));
    set(actions,
      btn('جرّب مرة تانية', () => { placed.length = 0; set(note); set(actions); draw(order[0]!.id); }, { cls: 'primary' }),
      btn('فرجيني الحل', () => {
        placed.splice(0, placed.length, ...tiles);
        solved = true;
        draw();
        void say(trainText(raw.de));
        yard.hidden = true;
        set(note, el('p', { class: 'verdict' }, 'اسمعها، وعيدها بصوت عالي مرتين.'));
        set(actions, btn('كمّل', () => done(false), { cls: 'primary', icon: 'next' }));
      }, { cls: 'quiet' }));
  }
  draw();
  return el('div', { class: 'task' }, el('p', { class: 'goal' }, step.ar), track, yard, note, actions);
}

/* ---------- الحكي: قلب التطبيق ---------- */
export type SpeakResult = 'ok' | 'close' | 'miss';
interface SpeakOpts {
  goal: Child;
  /** الأجوبة المقبولة، أول واحد هو النموذج */
  models: Phrase[];
  seconds?: number;
  wrong?: WrongAnswer;
  /** خيارات غلط إضافية لوضع «ما بقدر احكي هلق» */
  decoys?: string[];
  /** بلا مساعدة ولا اختيارات: لأصعب درجة */
  hard?: boolean;
  /** تسجيل الطالب إذا سجّل. اللي بياخده مسؤول يمحيه. */
  keep?: (clip: string) => void;
  done: (r: SpeakResult) => void;
}

export function speakTask(o: SpeakOpts): HTMLElement {
  const models = o.models.map(P);
  const target = models[0]!;
  const seconds = o.seconds ?? 6;
  const box = el('div', { class: 'task speak' });
  let recording: Recording | null = null;
  let listening: { abort(): void } | null = null;
  let clip = '';
  let timer = 0;
  let finished = false;

  const cleanup = () => {
    clearTimeout(timer);
    listening?.abort();
    if (recording) { const r = recording; recording = null; void r.stop().then((u) => URL.revokeObjectURL(u)); }
    if (clip) URL.revokeObjectURL(clip);
    clip = '';
  };
  /* إذا الطالب ترك الصفحة وهو عم يسجّل: منسكّر الميكروفون */
  const watch = new MutationObserver(() => { if (!box.isConnected) { cleanup(); watch.disconnect(); } });
  requestAnimationFrame(() => watch.observe(document.body, { childList: true, subtree: true }));
  const finish = (r: SpeakResult) => {
    if (finished) return;
    finished = true;
    if (r !== 'miss') store.spoke();
    watch.disconnect();
    if (clip && o.keep) { o.keep(clip); clip = ''; }
    cleanup();
    stopSpeaking();
    o.done(r);
  };

  function listen(): void {
    const clock = el('div', { class: 'clock', style: `--sec:${seconds}s`, 'aria-hidden': 'true' }, el('span', {}));
    const cue = el('p', { class: 'cue', 'aria-live': 'polite' }, 'احكيها بصوت عالي هلق');
    timer = window.setTimeout(() => { cue.textContent = 'خد وقتك. أي محاولة أحسن من السكوت.'; }, seconds * 1000);
    const useCheck = store.state.settings.recognize && canRecognize;
    const mic = useCheck
      ? btn('احكي وخلّيه يفحص', check, { cls: 'primary mic', icon: 'mic' })
      : canRecord ? btn('سجّل صوتي', startRecording, { cls: 'mic', icon: 'mic' }) : null;
    const reveal = btn('حكيتها، فرجيني الجواب', () => show(), { cls: useCheck ? '' : 'primary' });
    /* المساعدة درجات: أول الجملة، وبعدها الجملة كلها مع صوتها. أحسن من السكوت. */
    const hint = el('div', { class: 'hint-slot', 'aria-live': 'polite' });
    let helped = 0;
    const help = btn('ساعدني', () => {
      helped++;
      const words = target[0].split(' ');
      if (helped === 1 && words.length > 1) {
        set(hint, de(words.slice(0, Math.max(1, Math.floor(words.length / 2))).join(' ') + ' …', 'line'));
        help.lastChild!.textContent = 'كمان مساعدة';
        return;
      }
      set(hint, phraseRow(o.models[0]!, 1));
      void say(o.models[0]![0], 'normal', 1);
      cue.textContent = 'اسمعها، وعيدها بصوت عالي.';
      help.remove();
    }, { cls: 'quiet', icon: 'bulb' });
    set(box, el('p', { class: 'goal' }, o.goal), clock, cue, hint,
      el('div', { class: 'row' }, reveal, mic, o.hard ? null : help),
      !o.hard && (o.wrong || o.decoys?.length) ? btn('ما بقدر احكي هلق', choose, { cls: 'quiet small' }) : null);

    async function startRecording(): Promise<void> {
      if (recording) return;
      try {
        recording = await record();
        if (!box.isConnected) { cleanup(); return; }
        cue.textContent = 'عم يسجّل… احكي';
        set(mic!, icon('stop'), 'خلصت');
        mic!.classList.add('live');
        mic!.onclick = async (e) => {
          e.stopImmediatePropagation();
          const r = recording;
          recording = null;
          if (r) { clip = await r.stop(); show(); }
        };
      } catch {
        toast('الميكروفون مش مسموح. احكيها بصوت عالي بلا تسجيل.');
        mic!.remove();
      }
    }
    async function check(): Promise<void> {
      cue.textContent = 'عم اسمعك…';
      mic!.setAttribute('disabled', '');
      try {
        const r = recognize();
        listening = r;
        const heard = await r.result;
        listening = null;
        if (box.isConnected) show(heard ?? '');
      } catch {
        toast('فحص الكلام ما اشتغل بهالمتصفح. قيّم حالك إنت.');
        if (box.isConnected) show();
      }
    }
  }

  function modelList(): Child {
    return el('div', { class: 'models' }, o.models.map((m) => phraseRow(m, 1)));
  }
  function trap(): Child {
    return o.wrong ? el('p', { class: 'trap' }, el('b', {}, 'مش هيك: '), de(D(o.wrong[0]), 'struck'), el('span', {}, A(o.wrong[1]))) : null;
  }

  function show(heard?: string): void {
    clearTimeout(timer);
    const score = heard ? Math.max(...models.map((m) => similarity(m[0], heard))) : 0;
    const rate = (label: string, r: SpeakResult, cls: string) => btn(label, () => finish(r), { cls });
    const good = score >= 0.75;
    set(box, el('p', { class: 'goal small' }, o.goal), modelList(),
      heard !== undefined ? el('p', { class: 'verdict ' + (good ? 'ok' : '') }, heard ? ['سمعت: ', de(heard)] : 'ما سمعت شي. جرّب تقرّب الميكروفون المرة الجاية.') : null,
      clip ? el('div', { class: 'compare' }, el('span', {}, 'صوتك:'), el('audio', { controls: true, src: clip })) : null,
      trap(),
      el('p', { class: 'cue' }, 'كيف كانت معك؟'),
      el('div', { class: 'row rate' }, rate('قلتها', 'ok', 'good'), rate('قريبة', 'close', ''), rate('سكتت', 'miss', 'bad')));
    void say(o.models[0]![0], 'normal', 1);
    box.querySelector<HTMLElement>('.rate .btn')?.focus({ preventScroll: true });
  }

  /** بديل صامت: بالباص أو جنب حدا نايم */
  function choose(): void {
    clearTimeout(timer);
    const options = shuffle([target[0], ...(o.wrong ? [D(o.wrong[0])] : []), ...(o.decoys ?? []).map(D).filter((d) => !models.some((m) => m[0] === d)).slice(0, 1)]);
    /* المعنى مكتوب حتى يكون في جواب واحد صح، لأن أكتر من رد ممكن يزبط بالموقف */
    set(box, el('p', { class: 'goal' }, o.goal), el('p', { class: 'cue' }, 'أي وحدة معناها: ', el('b', {}, target[1])),
      el('div', { class: 'options' }, options.map((text) => el('button', {
        type: 'button', class: 'option', lang: 'de', dir: 'ltr', onclick: (e: MouseEvent) => {
          const ok = text === target[0];
          box.querySelectorAll<HTMLButtonElement>('.option').forEach((b) => { b.disabled = true; if (b.textContent === target[0]) b.classList.add('right'); });
          if (!ok) {
            (e.currentTarget as HTMLElement).classList.add('wrong');
            if (o.wrong && text === D(o.wrong[0])) store.addError(o.wrong[2], text, target[0]);
          }
          const next = btn('كمّل', () => { finished = true; watch.disconnect(); cleanup(); o.done(ok ? 'ok' : 'miss'); }, { cls: 'primary', icon: 'next' });
          add(box, [ok ? null : trap(), el('div', { class: 'row' }, next)]);
          next.focus({ preventScroll: true });
        },
      }, text))));
  }

  listen();
  return box;
}

/* ---------- سؤال اختيارات ---------- */
export function choiceTask(q: string, options: string[], correct: number, done: (ok: boolean) => void, german = false, picked: () => void = () => {}): HTMLElement {
  const order = shuffle(options.map((text, i) => ({ text, ok: i === correct })));
  const foot = el('div', { class: 'row' });
  const list = el('div', { class: 'options' }, order.map((o) => {
    const isDe = german || !/[\u0600-\u06FF]/.test(o.text);
    return el('button', {
      type: 'button', class: 'option', lang: isDe ? 'de' : undefined, dir: isDe ? 'ltr' : undefined, 'data-ok': o.ok ? '1' : undefined,
      onclick: (e: MouseEvent) => {
        list.querySelectorAll<HTMLButtonElement>('.option').forEach((b) => { b.disabled = true; if (b.dataset.ok) b.classList.add('right'); });
        if (!o.ok) (e.currentTarget as HTMLElement).classList.add('wrong');
        picked();
        const next = btn('كمّل', () => done(o.ok), { cls: 'primary', icon: 'next' });
        set(foot, next);
        next.focus({ preventScroll: true });
      },
    }, o.text);
  }));
  const isDeQ = !/[\u0600-\u06FF]/.test(q);
  return el('div', { class: 'task' }, el('p', { class: 'goal', lang: isDeQ ? 'de' : undefined, dir: isDeQ ? 'ltr' : undefined }, q), list, foot);
}

/* ---------- تسلسل خطوات مع خط تقدّم ---------- */
export type Step = (host: HTMLElement, next: () => void) => void | (() => void);

export function runner(host: HTMLElement, steps: { name: string; run: Step }[], start: number, onStep: (i: number) => void, onDone: () => void): () => void {
  let clean: void | (() => void);
  const bar = el('ol', { class: 'stops', 'aria-label': 'خطوات المحطة' });
  const body = el('div', { class: 'step' });
  host.append(bar, body);
  function go(i: number): void {
    clean?.();
    clean = undefined;
    stopSpeaking();
    if (i >= steps.length) { onDone(); return; }
    onStep(i);
    set(bar, steps.map((s, j) => el('li', { class: j < i ? 'past' : j === i ? 'now' : '', 'aria-current': j === i ? 'step' : undefined }, el('span', {}, s.name))));
    set(body);
    clean = steps[i]!.run(body, () => go(i + 1));
    window.scrollTo({ top: 0 });
  }
  go(Math.min(start, steps.length - 1));
  return () => { clean?.(); stopSpeaking(); };
}

export const head = (title: string, text?: Child, back?: [string, string]): HTMLElement =>
  el('header', { class: 'head' },
    back ? el('a', { class: 'back', href: back[1] }, icon('back'), back[0]) : null,
    el('h1', { tabindex: '-1' }, title), text ? el('p', { class: 'sub' }, text) : null);

export const errorChip = (tag: ErrorTag) => el('span', { class: 'chip' }, ERROR_NAMES[tag].name);
