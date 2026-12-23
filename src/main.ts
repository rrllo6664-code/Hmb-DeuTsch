import './styles/app.css';
import { applySettings, type View } from './app';
import { onSilent, stopSpeaking } from './core/speech';
import { ask, el, toast } from './ui/dom';
import { icon } from './ui/icons';
import { aboutView, alphabetView, appointmentView, appointmentsView, callView, callsView, gameView, gamesView, kitView, rescueView, soundView, soundsView, streetView } from './views/kit';
import { aboutAppView, audioHelpView, mapView, meView, placementView, todayView } from './views/main-views';
import { replayView, sceneView } from './views/replay';
import { mistakesView, reviewView } from './views/review';
import { stationView } from './views/station';

/** الصفحات: #name أو #name-arg. [العرض، عنوان التبويب، القسم بالقائمة] */
const ROUTES: Record<string, [View, string, string]> = {
  today: [todayView, 'اليوم', 'today'], review: [reviewView, 'المراجعة', 'today'], placement: [placementView, 'تحديد المستوى', 'today'],
  map: [mapView, 'الخريطة', 'map'], station: [stationView, 'محطة', 'map'],
  replay: [replayView, 'أعِد المشهد', 'replay'], scene: [sceneView, 'أعِد المشهد', 'replay'],
  kit: [kitView, 'العدّة', 'kit'], appointments: [appointmentsView, 'عندي موعد', 'kit'], appointment: [appointmentView, 'عندي موعد', 'kit'],
  rescue: [rescueView, 'جمل النجاة', 'kit'], 'about-me': [aboutView, 'احكي عن حالك', 'kit'], calls: [callsView, 'مكالمة تلفون', 'kit'], call: [callView, 'مكالمة تلفون', 'kit'],
  sounds: [soundsView, 'النطق', 'kit'], sound: [soundView, 'النطق', 'kit'], alphabet: [alphabetView, 'الحروف', 'kit'], street: [streetView, 'شارع برلين', 'kit'],
  games: [gamesView, 'ألعاب', 'kit'], game: [gameView, 'ألعاب', 'kit'], mistakes: [mistakesView, 'دفتر الأخطاء', 'kit'],
  me: [meView, 'تقدّمي', 'me'], about: [aboutAppView, 'عن التطبيق', 'me'], 'audio-help': [audioHelpView, 'مشكلة بالصوت', 'me'],
};
/** روابط النسخة القديمة لسا بتشتغل */
const OLD: Record<string, string> = { home: 'today', lessons: 'map', cards: 'review', slang: 'street' };
const NAV = [['today', 'اليوم', 'today'], ['map', 'الخريطة', 'map'], ['replay', 'أعِد المشهد', 'replay'], ['kit', 'العدّة', 'kit'], ['me', 'تقدّمي', 'me']] as const;

const main = document.getElementById('main')!;
const nav = document.getElementById('nav')!;
nav.append(...NAV.map(([id, name, ic]) => el('a', { href: '#' + id, 'data-id': id }, icon(ic), el('span', {}, name))));

let clean: void | (() => void);
let first = true;

function resolve(): [View, string, string, string] {
  let hash = '';
  try { hash = decodeURIComponent(location.hash.slice(1)); } catch { /* رابط مكسور */ }
  hash = OLD[hash.split('/')[0]!] ?? hash;
  const exact = ROUTES[hash];
  if (exact) return [...exact, ''];
  const cut = hash.indexOf('-');
  const r = cut > 0 ? ROUTES[hash.slice(0, cut)] : undefined;
  return r ? [...r, hash.slice(cut + 1)] : [...ROUTES.today!, ''];
}

function route(): void {
  clean?.();
  stopSpeaking();
  const [view, title, tab, arg] = resolve();
  main.replaceChildren();
  main.className = '';
  clean = view(main, arg);
  document.title = `${title} · HM Deutsch`;
  nav.querySelectorAll('a').forEach((a) => { if (a.dataset.id === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (!first) {
    window.scrollTo({ top: 0 });
    main.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
  }
  first = false;
}

/* مرة وحدة بالزيارة: إذا الجهاز ما نطق، منقول للطالب بدل ما يضل يكبس */
let told = false;
onSilent(() => {
  if (told || location.hash === '#audio-help' || document.hidden) return;
  told = true;
  void ask('ما طلع صوت', 'ما قدرنا نشغّل الصوت. تأكد من الإنترنت، أو شوف الخطوات.', 'فرجيني الحل', 'primary').then((yes) => { if (yes) location.hash = '#audio-help'; });
});

applySettings();
window.addEventListener('hashchange', route);
route();

if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol.startsWith('http') && window.top === window.self) {
  navigator.serviceWorker.register('service-worker.js').then((reg) => {
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w?.addEventListener('statechange', () => { if (w.state === 'activated' && navigator.serviceWorker.controller) toast('في نسخة جديدة. حدّث الصفحة لما تخلص.'); });
    });
  }).catch(() => { /* بيشتغل عادي بس بلا وضع أوفلاين */ });
}
