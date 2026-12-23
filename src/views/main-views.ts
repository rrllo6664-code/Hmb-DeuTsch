import { A, applySettings, D, say, store, type View } from '../app';
import { stations, stationsOf, wordsOf } from '../content';
import { placement } from '../content/extras';
import { scenes } from '../content/scenes';
import { homeCities, jobs } from '../content/extras';
import { LEVELS, type Level, type TrainStep } from '../content/types';
import { canRecognize, allClips, canSpeak, clipError, fetchClips, speak, voiceCount } from '../core/speech';
import { VOICES } from '../content/voices';
import { DAILY_GOAL, SOLID, type Settings } from '../core/store';
import { parseTrain, trainText } from '../core/train';
import { add, ask, btn, de, el, iconBtn, link, reducedMotion, set, toast, type Child } from '../ui/dom';
import { icon } from '../ui/icons';
import { choiceTask, head, wagon } from '../ui/parts';
import { nextStation } from './station';
import { reviewCount } from './review';

export const LEVEL_NAMES: Record<Level, [string, string]> = {
  A1: ['مبتدئ', 'جملك الأولى: تعارف، مخبز، دكتور'],
  A2: ['مبتدئ متقدّم', 'تحكي شو صار، وتحل مشاكل كل يوم'],
  B1: ['متوسط', 'شغل، رأي، شكوى، وجمل أطول'],
  B2: ['متقدّم', 'تفاوض، تعترض، وتفهم المزح'],
};

/* ---------- قطار الواجهة: جملة عم تكبر ---------- */
function heroTrain(steps: TrainStep[]): { node: HTMLElement; stop(): void } {
  const track = el('div', { class: 'train hero-train', lang: 'de', dir: 'ltr' });
  const cap = el('p', { class: 'hero-ar' });
  let i = 0;
  let timer = 0;
  const show = () => {
    const s = steps[i % steps.length]!;
    set(track, parseTrain(D(s.de)).map((w, j) => wagon(w, w.text, j)));
    track.setAttribute('aria-label', D(trainText(s.de)));
    set(cap, A(s.ar));
  };
  const tick = () => { i++; show(); timer = window.setTimeout(tick, 4200); };
  show();
  if (reducedMotion()) { i = steps.length - 1; show(); } else timer = window.setTimeout(tick, 3200);
  const node = el('div', { class: 'tunnel' }, track, el('div', { class: 'rails', 'aria-hidden': 'true' }), cap,
    canSpeak ? iconBtn('speaker', 'اسمع الجملة', () => { clearTimeout(timer); void say(trainText(steps[i % steps.length]!.de)); }, 'on-dark') : null);
  return { node, stop: () => clearTimeout(timer) };
}

const times = (x: number, one: string, two: string, few: string, many: string) =>
  (x === 1 ? one : x === 2 ? two : `${x} ${x >= 3 && x <= 10 ? few : many}`);

/* ---------- اليوم ---------- */
export const todayView: View = (host) => {
  if (!store.state.placed) return welcome(host);
  const level = store.state.level;
  const n = nextStation();
  const due = reviewCount();
  const errors = store.state.errors.length;
  const spoken = store.spokenToday();
  const streak = store.streak();
  const hero = heroTrain((n ?? stationsOf(level)[0]!).train);
  const legs: { href: string; title: string; text: string; ready: boolean }[] = [
    { href: '#review', title: 'راجع', text: due ? times(due, 'جملة وحدة مستنيتك', 'جملتين مستنيينك', 'جمل وكلمات مستنيتك', 'جملة وكلمة مستنيتك') : 'ما في شي مستحق اليوم', ready: due > 0 },
    { href: n ? `#station-${n.id}` : '#map', title: n ? `محطة: ${n.name}` : 'اختار محطة', text: n ? (store.stationStep(n.id) ? 'كمّل من وين وقفت' : `بعدها ${n.can}`) : `خلصت كل محطات ${level}`, ready: true },
    { href: '#mistakes', title: 'صلّح غلطة', text: errors ? times(errors, 'غلطة وحدة بالدفتر', 'غلطتين بالدفتر', 'غلطات بالدفتر', 'غلطة بالدفتر') : 'الدفتر فاضي', ready: errors > 0 },
  ];
  const start = legs.find((l) => l.ready)!;
  add(host, [
    el('section', { class: 'hero' }, el('div', { class: 'hero-in' },
      el('h1', { tabindex: '-1' }, store.state.profileSet ? `أهلين ${store.state.profile.name}، احكي شوي اليوم` : 'احكي ألماني اليوم'),
      hero.node,
      el('div', { class: 'row start' }, link('ابدأ جلسة اليوم', start.href, { cls: 'primary big', icon: 'play' }),
        el('span', { class: 'hero-note' }, `${spoken} من ${DAILY_GOAL} مرة حكيت فيها اليوم`, el('span', { class: 'meter' }, el('span', { style: `width:${Math.min(100, (spoken / DAILY_GOAL) * 100)}%` })))))),
    el('ol', { class: 'legs' }, legs.map((l) => el('li', { class: l.ready ? '' : 'off' }, el('a', { href: l.href }, el('b', {}, l.title), el('span', {}, l.text))))),
    el('div', { class: 'duo' },
      el('a', { class: 'panel replay-card', href: '#replay' }, icon('replay'), el('h2', {}, 'صار معك موقف وسكتت؟'), el('p', {}, 'رجّع المشهد وجاوب متل ما كنت بتتمنى.')),
      el('a', { class: 'panel', href: '#appointments' }, icon('today'), el('h2', {}, 'عندك موعد بكرا؟'), el('p', {}, 'خمس دقايق تحضير قبل الدكتور أو الدائرة.'))),
    streak > 1 ? el('p', { class: 'center sub' }, `${times(streak, '', 'يومين', 'أيام', 'يوم')} ورا بعض. كمّل!`) : null,
  ]);
  return hero.stop;
};

/* ---------- صوت المعلّم ---------- */
function voicePicker(): HTMLElement {
  const st = store.state.settings;
  return el('div', { class: 'voices', role: 'radiogroup', 'aria-label': 'صوت المعلّم' },
    VOICES.map((v) => {
      const input = el('input', { type: 'radio', name: 'voice', id: `voice-${v.id}`, value: v.id, checked: st.voice === v.id, onchange: () => { st.voice = v.id; store.save(); applySettings(); hear(); } });
      const hear = () => { void speak('Guten Tag, wie geht es Ihnen?', { rate: st.rate, as: v.id }); };
      return el('div', { class: 'voice' }, input,
        el('label', { for: `voice-${v.id}` }, de(v.name), el('span', { class: 'sub' }, v.ar)),
        iconBtn('speaker', `اسمع صوت ${v.name}`, hear));
    }));
}
const VOICE_NOTE = 'الأصوات مولّدة بالكمبيوتر، مش تسجيل ناس حقيقيين. الشخص التاني بالحوار بيكون من الجنس التاني.';

/* ---------- أول زيارة ---------- */
function welcome(host: HTMLElement): () => void {
  const hero = heroTrain([
    { de: 'Ich|*spreche|Deutsch', ar: 'أنا بحكي ألماني' },
    { de: 'Jeden Tag|*spreche|ich|Deutsch', ar: 'كل يوم بحكي ألماني' },
    { de: 'Jeden Tag|*spreche|ich|besser|Deutsch', ar: 'كل يوم بحكي ألماني أحسن' },
  ]);
  const choose = (l: Level) => { store.state.level = l; store.state.placed = true; store.save(); location.hash = '#today'; if (location.hash === '#today') window.dispatchEvent(new HashChangeEvent('hashchange')); };
  add(host, [
    el('section', { class: 'hero' }, el('div', { class: 'hero-in' },
      el('h1', { tabindex: '-1' }, 'بتعرف القواعد، بس لما يحكوا معك بتسكت؟'),
      hero.node,
      el('p', { class: 'hero-lead' }, 'هون بتبلّش بالحكي من أول دقيقة: مواقف حقيقية من ألمانيا، وجوابك بصوتك. والقاعدة بتجي بعدين بسطر واحد.'),
      el('div', { class: 'row start' }, link('حدّد مستواي بدقيقتين', '#placement', { cls: 'primary big' }), btn('أنا من الصفر', () => choose('A1'), { cls: 'on-dark' })))),
    el('h2', {}, 'مين بدك يعلّمك؟'), voicePicker(), el('p', { class: 'sub' }, 'فيك تبدّله بأي وقت من «تقدّمي». ', VOICE_NOTE),
    el('h2', {}, 'اختار مستواك'),
    el('div', { class: 'levels' }, LEVELS.map((l) => el('button', { type: 'button', class: `level ${l}`, onclick: () => choose(l) }, el('span', { class: `badge ${l}` }, l), el('b', {}, LEVEL_NAMES[l][0]), el('span', {}, LEVEL_NAMES[l][1])))),
    el('p', { class: 'sub' }, 'مجاني، بلا حساب، وتقدّمك بيضل على جهازك. وبيساعدك تحكي، بس ما بيغطي منهاج امتحان كامل.'),
  ]);
  return hero.stop;
}

/* ---------- تحديد المستوى: بيوقف عند أول مستوى صعب ---------- */
export const placementView: View = (host) => {
  const box = el('div', {});
  let lv = 0;
  let q = 0;
  let right = 0;
  function result(level: Level): void {
    set(box, el('div', { class: 'arrived' }, el('span', { class: `badge big ${level}` }, level), el('h2', {}, `بقترح تبلّش من ${level}`), el('p', {}, LEVEL_NAMES[level][1], '. وكل الخطوط مفتوحة إلك إذا حسيته سهل أو صعب.'),
      el('div', { class: 'row' }, btn(`ابدأ من ${level}`, () => { store.state.level = level; store.state.placed = true; store.save(); location.hash = '#today'; }, { cls: 'primary big' }), link('اختار غيره', '#map', { cls: 'quiet' }))));
    store.state.level = level;
    store.state.placed = true;
    store.save();
  }
  function show(): void {
    const level = LEVELS[lv]!;
    const items = placement.filter((p) => p.level === level);
    const item = items[q];
    if (!item) {
      /* 3 من 4 لينتقل للمستوى اللي بعده */
      if (right >= 3 && lv < LEVELS.length - 1) { lv++; q = 0; right = 0; show(); } else result(level);
      return;
    }
    set(box, el('div', { class: 'ask' }, de(item.say, 'big'), canSpeak && !item.say.includes('…') ? iconBtn('speaker', 'اسمعها', () => { void say(item.say); }) : null),
      choiceTask(item.ask, item.options, item.correct, (ok) => { if (ok) right++; q++; show(); }));
  }
  host.append(head('وين نبلّش؟', 'أسئلة قصيرة، وبتوقف لحالها لما تصعب. ما في علامة.'), box);
  show();
};

/* ---------- الخريطة ---------- */
export const mapView: View = (host, arg) => {
  let level = LEVELS.find((l) => l.toLowerCase() === arg) ?? store.state.level;
  const line = el('div', {});
  const tabs = el('div', { class: 'levels tabs', role: 'group', 'aria-label': 'المستوى' });
  function draw(): void {
    set(tabs, LEVELS.map((l) => {
      const all = stationsOf(l);
      const done = all.filter((s) => store.stationDone(s.id)).length;
      return el('button', { type: 'button', class: `level ${l}`, 'aria-pressed': String(l === level), onclick: () => { level = l; store.state.level = l; store.state.placed = true; store.save(); draw(); } },
        el('span', { class: `badge ${l}` }, l), el('b', {}, LEVEL_NAMES[l][0]), el('span', {}, `${done} من ${all.length} محطات`));
    }));
    const next = nextStation();
    set(line, el('ol', { class: `metro ${level}` },
      level === 'A1' ? el('li', { class: 'zero' }, el('a', { href: '#alphabet' }, el('span', { class: 'dot' }), el('span', { class: 'grow' }, el('b', {}, 'المحطة صفر: الحروف'), el('span', { class: 'sub' }, 'إذا لسا ما بتقرا ألماني منيح، ابدأ من هون')))) : null,
      stationsOf(level).map((s) => {
        const done = store.stationDone(s.id);
        const here = s === next;
        return el('li', { class: done ? 'done' : here ? 'here' : '' }, el('a', { href: `#station-${s.id}` },
          el('span', { class: 'dot' }, done ? icon('check') : null),
          el('span', { class: 'grow' }, de(s.nameDe, 'stop-de'), el('b', {}, s.name), el('span', { class: 'sub' }, s.can)),
          here ? el('span', { class: 'chip here-chip' }, store.stationStep(s.id) ? 'كمّل' : 'إنت هون') : null));
      })),
      level === 'B1' || level === 'B2' ? el('p', { class: 'tip' }, `هالخط بيدرّبك تحكي بست مواقف من ${level}، وما بيغطي منهاج ${level} كامل. إذا عندك امتحان، خليه مع كورس.`) : null);
  }
  host.append(head('خريطة الخطوط', 'كل خط مستوى، وكل محطة موقف بتطلع منه عم تحكي.'), tabs, line);
  draw();
};

/* ---------- أنا ---------- */
export const meView: View = (host) => {
  const st = store.state;
  const can = stations.filter((s) => store.stationDone(s.id));
  const words = stations.flatMap((s) => wordsOf(s.id));
  const solid = words.filter((w) => store.level(w.id) >= SOLID).length;
  const won = scenes.filter((s) => st.scenes[s.id]?.won).length;
  const missions = Object.keys(st.missions).length;
  const fact = (num: number, text: string) => el('div', {}, el('b', {}, num), el('span', {}, text));

  const nameField = el('input', { id: 'p-name', value: st.profileSet ? st.profile.name : '', maxlength: 40, dir: 'ltr', autocomplete: 'given-name', placeholder: 'Sami' });
  const city = el('input', { id: 'p-city', value: st.profileSet ? st.profile.city : '', maxlength: 40, dir: 'ltr', list: 'cities', placeholder: 'Homs' });
  const town = el('input', { id: 'p-town', value: st.profileSet ? st.profile.town : '', maxlength: 40, dir: 'ltr', placeholder: 'Berlin' });
  const months = el('input', { id: 'p-months', type: 'number', min: 1, max: 600, value: st.profile.months, dir: 'ltr' });
  const job = el('select', { id: 'p-job' }, jobs.map((j) => el('option', { value: j[0], selected: j[0] === st.profile.job }, j[2])));
  const gender = el('select', { id: 'p-gender' }, el('option', { value: 'm', selected: st.profile.gender === 'm' }, 'مذكر (Koch)'), el('option', { value: 'f', selected: st.profile.gender === 'f' }, 'مؤنث (Köchin)'));
  const field = (label: string, id: string, input: HTMLElement) => el('div', { class: 'field' }, el('label', { for: id }, label), input);
  const form = el('form', { class: 'form', onsubmit: (e: Event) => {
    e.preventDefault();
    const p = st.profile;
    st.profile = { name: nameField.value.trim() || p.name, city: city.value.trim() || p.city, town: town.value.trim() || p.town, job: job.value, gender: gender.value === 'f' ? 'f' : 'm', months: Math.max(1, Math.min(600, Number(months.value) || p.months)) };
    st.profileSet = true;
    store.save();
    toast('تمام، هلق الجمل صارت عنك إنت');
  } },
    field('الاسم (بحروف لاتينية)', 'p-name', nameField), field('من وين إنت؟', 'p-city', city), field('وين ساكن هلق؟', 'p-town', town),
    field('مهنتك', 'p-job', job), field('صيغة المهنة', 'p-gender', gender), field('كم شهر صرلك بألمانيا؟', 'p-months', months),
    el('datalist', { id: 'cities' }, homeCities.map((c) => el('option', { value: c[0] }, c[1]))),
    el('div', { class: 'row start' }, el('button', { class: 'btn primary', type: 'submit' }, 'احفظ'), link('شوف جملك', '#about-me', { cls: 'quiet' })));

  const theme = el('select', { id: 's-theme', onchange: () => { st.settings.theme = theme.value as Settings['theme']; store.save(); applySettings(); } },
    ([['auto', 'متل الجهاز'], ['light', 'فاتح'], ['dark', 'داكن']] as const).map(([v, t]) => el('option', { value: v, selected: v === st.settings.theme }, t)));
  const rate = el('input', { id: 's-rate', type: 'range', min: 0.6, max: 1.1, step: 0.1, value: st.settings.rate, dir: 'ltr', onchange: () => { st.settings.rate = Number(rate.value); store.save(); void say('Guten Tag, wie geht es Ihnen?'); } });
  const rec = el('input', { id: 's-rec', type: 'checkbox', checked: st.settings.recognize, onchange: () => { st.settings.recognize = rec.checked; store.save(); } });

  const file = el('input', { id: 'import', type: 'file', accept: 'application/json,.json', hidden: true, onchange: async () => {
    const f = file.files?.[0];
    if (!f) return;
    const text = await f.text();
    file.value = '';
    if (!(await ask('استعادة نسخة', 'تقدّمك الحالي رح يتبدّل بالنسخة اللي اخترتها.', 'بدّله'))) return;
    try { store.importData(text); applySettings(); toast('رجع تقدّمك'); window.dispatchEvent(new HashChangeEvent('hashchange')); } catch { toast('هالملف مش نسخة من HM Deutsch'); }
  } });
  const exportFile = () => {
    const url = URL.createObjectURL(new Blob([store.exportData()], { type: 'application/json' }));
    const a = el('a', { href: url, download: `hm-deutsch-${store.today()}.json` });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  let downloading = false;
  let here = true;
  const download = async (e: MouseEvent) => {
    const b = e.currentTarget as HTMLButtonElement;
    if (downloading) return;
    if (!navigator.serviceWorker.controller) { toast('افتح التطبيق مرة تانية وجرّب، لسا عم يتجهّز.'); return; }
    downloading = true;
    const urls = allClips();
    const n = await fetchClips(urls, (d) => { b.textContent = `عم ينزل ${Math.floor((d / urls.length) * 100)}%`; }, () => here);
    downloading = false;
    b.textContent = n === urls.length ? 'نزلت كلها' : 'كمّل التنزيل';
  };

  add(host, [
    head(st.profileSet ? st.profile.name : 'تقدّمي'),
    !store.saved ? el('p', { class: 'warn' }, 'متصفحك مانع الحفظ (ممكن تصفح خفي). تقدّمك بيروح لما تسكّر الصفحة.') : null,
    el('div', { class: 'facts' }, fact(can.length, `موقف بتقدر تحكي فيه من ${stations.length}`), fact(won, 'مشهد ربحته'), fact(missions, 'مهمة عملتها بالحياة'), fact(st.spoken.total, 'مرة حكيت بصوتك'), fact(solid, 'كلمة ثابتة')),
    can.length ? el('section', {}, el('h2', {}, 'هلق بتقدر…'), el('ul', { class: 'can' }, can.map((s) => el('li', {}, icon('check'), el('a', { href: `#station-${s.id}` }, s.can.replace(/^بتقدر /, '')))))) : null,
    el('h2', {}, 'خلّي الجمل عنك'), el('p', { class: 'sub' }, 'منستخدمها بالجمل بس، وبتضل على جهازك.'), form,
    el('h2', {}, 'صوت المعلّم'), voicePicker(), el('p', { class: 'sub' }, VOICE_NOTE),
    el('h2', {}, 'الإعدادات'),
    el('div', { class: 'form' }, field('الألوان', 's-theme', theme), field('سرعة الصوت', 's-rate', rate),
      canRecognize ? el('div', { class: 'field wide check' }, rec, el('label', { for: 's-rec' }, el('b', {}, 'فحص كلامي تلقائيًا'), el('span', { class: 'sub' }, 'المتصفح ممكن يبعت صوتك لسيرفرات الشركة اللي عملته (متل Google أو Apple) ليحوّله لنص. بلاه، تسجيلك بيضل على جهازك وإنت بتقيّم حالك.'))) : null),
    !canSpeak ? el('p', { class: 'warn' }, 'هالمتصفح ما بيدعم النطق. جرّب Chrome أو Safari أو Edge.') : null,
    'serviceWorker' in navigator ? el('p', { class: 'sub' }, 'الأصوات بتنزل لحالها وإنت عم تتعلم. إذا بدك كل أصوات المعلّم اللي اخترته بلا إنترنت، نزّلها مرة وحدة (بين 20 و24 ميغا).') : null,
    el('div', { class: 'row start' }, 'serviceWorker' in navigator ? btn('نزّل كل الأصوات', download) : null, link('ما عم تسمع صوت؟', '#audio-help', { cls: 'quiet', icon: 'speaker' }), link('عن التطبيق', '#about', { cls: 'quiet' })),
    el('h2', {}, 'نسخة احتياطية'), el('p', { class: 'sub' }, 'تقدّمك على هالجهاز بس. صدّر نسخة إذا بدك تنقله أو تحميه.'),
    el('div', { class: 'row start' }, btn('صدّر ملف', exportFile), btn('انسخها كنص', () => { navigator.clipboard.writeText(store.exportData()).then(() => toast('انتسخت. الصقها بمكان آمن.'), () => toast('المتصفح ما سمح بالنسخ')); }), btn('استعد نسخة', () => file.click()), file,
      btn('امسح كلشي', async () => { if (await ask('مسح كل التقدّم', 'ما في رجعة. صدّر نسخة قبل إذا مش متأكد.', 'امسح')) { store.reset(); applySettings(); location.hash = '#today'; } }, { cls: 'danger quiet' })),
  ] as Child);
  return () => { here = false; };
};

/* ---------- ما في صوت ---------- */
export const audioHelpView: View = (host) => {
  const out = el('div', { 'aria-live': 'polite' });
  const test = btn('جرّب الصوت', async () => {
    set(out, el('p', { class: 'cue' }, 'لازم تسمع هلق: ', de('Guten Tag! Hören Sie mich?')));
    const r = await say('Guten Tag! Hören Sie mich?');
    if (r === 'stopped') return;
    const c = voiceCount();
    set(out, r === 'silent'
      ? el('p', { class: 'warn' }, 'المقطع ما اشتغل. تأكد إنك على الإنترنت، وجرّب متصفح تاني (Chrome أو Safari).')
      : el('p', { class: 'tip' }, 'المقطع اشتغل للآخر. إذا ما سمعت شي، المشكلة بمستوى الصوت أو بسماعة موصولة.'),
    el('p', { class: 'sub' }, `للدعم: النتيجة ${r === 'silent' ? 'ما بلّش' : 'اشتغل'}${clipError() ? `، خطأ ${clipError()}` : ''}، أصوات الجهاز ${c.all}، منها ألماني ${c.german}.`));
  }, { cls: 'primary big', icon: 'speaker' });
  add(host, [head('ما عم تسمع صوت؟', 'اكبس الزر وشوف شو بيقلك.', ['تقدّمي', '#me']),
    el('div', { class: 'row start' }, test), out,
    el('ol', { class: 'points' }, [
      'علّي الصوت بأزرار الموبايل وإنت عم تسمع الجملة، مش قبل. صوت الوسائط غير صوت الرنّة.',
      'شيل الموبايل عن الصامت وعن «عدم الإزعاج».',
      'افصل البلوتوث. كتير مرات الصوت بيكون طالع من سماعة أو سيارة موصولة.',
      'إذا فاتح الرابط من جوّا واتساب أو فيسبوك، افتحه بـ Chrome أو Safari.',
      'سكّر التطبيق تمامًا وافتحه من جديد.',
    ].map((x) => el('li', {}, x))),
    el('p', { class: 'sub' }, 'الجمل اللي فيها اسمك أو مدينة مش معروفة بينطقها صوت الجهاز نفسه. إذا ما عنده صوت ألماني، بتسمع مثال بداله.')]);
};

/* ---------- عن التطبيق ---------- */
export const aboutAppView: View = (host) => {
  add(host, [head('عن التطبيق', 'HM Deutsch: احكي ألماني من أول دقيقة.', ['تقدّمي', '#me']),
    el('section', { class: 'panel' }, el('span', { class: 'sub' }, 'المطوّر'), el('h2', {}, 'حسام الصباغ'), el('p', { lang: 'en', dir: 'ltr', class: 'latin' }, 'Hussam Alsabbagh')),
    el('h2', {}, 'ليش هالتطبيق؟'),
    el('p', {}, 'كتير منا تعلّم القواعد، ولما حدا حكى معه بالألماني سكت. هون بتحكي أول بمواقف حقيقية، والقاعدة بتجي بعدين بسطر واحد.'),
    el('p', {}, 'الأصوات مولّدة بالذكاء الاصطناعي (Supertonic 3)، مش تسجيل ناس حقيقيين. إذا سمعت لفظ غريب، اعتمد على مدرّسك.'),
    el('p', {}, 'التطبيق مجاني وبلا حساب، وتقدّمك بيضل على جهازك.'),
    el('div', { class: 'row start' }, link('الخصوصية و Impressum', 'privacy.html', { cls: 'quiet' }))]);
};
