import { clipNow } from '../core/speech';
import { reducedMotion } from '../ui/dom';
import { icon } from '../ui/icons';
import { Actor, LOOKS, type Hold, type LookId, type Mood } from './actor';
import { envelopeNow, loadEnvelope } from './envelope';
import { SETS, type SetArt, type SetId } from './sets';

const NS = 'http://www.w3.org/2000/svg';

export interface Stage {
  el: HTMLElement;
  /** مزاج الشخصية وهي ساكتة. لما يشتغل صوتها، بتحكي لحالها. */
  mood(m: Mood): void;
  flash(m: Mood, seconds: number): void;
  /** زميل بيجي يساعد */
  colleague(on: boolean): void;
  bag(on: boolean): void;
  ink(on: boolean): void;
  /** بيمشي وبيطلع من المشهد، أو بيرجع */
  leave(on: boolean): void;
  /** مين واقف قدامك: الشخص الأصلي، ولا (بتبديل الأدوار) الزبون */
  swap(to: 'npc' | 'customer'): void;
  /** بيحضّر شكل الصوت قبل ما ينحكى */
  prepare(urls: string[]): void;
  stop(): void;
}

/** مين وين: الديكور والشخص، وصوته، وشو ماسك */
export interface Cast { set: SetId; look: LookId; voice: 'anna' | 'paul'; hold?: Hold; /** عالتلفون: هو بمكان وإنت بمكان */ call?: true; /** مزاجه وهو ناطر */ mood?: 'angry' }

export function createStage(cast: Cast): Stage {
  const { set, look } = cast;
  const calm = reducedMotion();
  const art: SetArt = SETS[set];
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 400 300');
  svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', art.name);
  svg.innerHTML = `${art.back}<g data-l="people"></g>${art.front}<g data-l="props">${art.props ?? ''}</g><g data-l="arms"></g>`;
  const layer = (n: string) => svg.querySelector<SVGGElement>(`[data-l=${n}]`)!;
  const prop = (n: string) => svg.querySelector<SVGElement>(`[data-prop=${n}]`);
  const el = document.createElement('div');
  el.className = 'theatre';
  el.append(svg);
  if (cast.call) { const c = document.createElement('span'); c.className = 'on-call'; c.append(icon('phone'), 'عالتلفون'); el.append(c); }

  const cue = (m: Mood): Mood => (cast.mood && speaker === 'npc' && ['idle', 'listen', 'hurry', 'puzzled'].includes(m) ? cast.mood : m);
  let main = new Actor(LOOKS[look], 200, calm, !art.counter, cast.hold ?? null);
  let helper: Actor | null = null;
  let speaker: 'npc' | 'me' = 'npc';
  main.set(cue('idle'));
  const mount = () => {
    layer('people').replaceChildren(...(helper ? [helper.el] : []), main.el);
    layer('arms').replaceChildren(...(helper ? [helper.arms] : []), main.arms);
  };
  mount();

  const place = { bag: { x: 520, goal: 520 }, helperGone: false };
  const draw = () => {
    prop('paper')?.setAttribute('transform', `translate(${(main.x + 2).toFixed(1)} 274)`);
    prop('bag')?.setAttribute('transform', `translate(${place.bag.x.toFixed(1)} 272)`);
  };

  let raf = 0;
  let last = 0;
  let inked = 0;
  let inkGoal = 0;
  function frame(now: number): void {
    raf = requestAnimationFrame(frame);
    if (!el.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const clip = clipNow();
    let talk: { open: number; hiss: number; asking: boolean } | null = null;
    if (clip && (clip.npc ? 'npc' : 'me') === speaker) {
      const e = envelopeNow(clip.url);
      if (!e) void loadEnvelope(clip.url);
      const at = e ? Math.min(e.open.length - 1, Math.floor(clip.time * e.fps)) : 0;
      /* لحد ما ينفك المقطع: حركة تقريبية */
      talk = { open: e ? e.open[at]! : Math.max(0, Math.sin(now / 70)) * 0.6, hiss: e ? e.hiss[at]! : 0, asking: clip.question && clip.length > 0 && clip.time > clip.length * 0.62 };
    }
    main.step(dt, talk);
    helper?.step(dt, null);
    if (helper && place.helperGone && helper.x > 505) { helper = null; mount(); }
    place.bag.x += (place.bag.goal - place.bag.x) * (calm ? 1 : 1 - Math.exp(-dt * 5));
    if (inked !== inkGoal) {
      inked = calm ? inkGoal : Math.max(0, Math.min(1, inked + Math.sign(inkGoal - inked) * dt));
      if (Math.abs(inked - inkGoal) < 0.02) inked = inkGoal;
      svg.querySelector('[data-ink]')?.setAttribute('stroke-dashoffset', String(40 * (1 - inked)));
    }
    draw();
  }
  draw();
  raf = requestAnimationFrame(frame);

  return {
    el,
    mood: (m) => main.set(cue(m)),
    flash: (m, s) => main.flash(m, s),
    leave: (on) => { main.set(on ? 'hurry' : cue('idle')); main.walk(on ? -160 : 200); },
    colleague(on) {
      if (on && !helper) { helper = new Actor(LOOKS.colleague, 510, calm, !art.counter); mount(); }
      place.helperGone = !on;
      helper?.walk(on ? 302 : 520);
      helper?.set(on ? 'read' : 'idle');
      main.walk(on ? 124 : 200);
    },
    bag: (on) => { place.bag.goal = on ? 86 : 520; },
    ink: (on) => { inkGoal = on ? 1 : 0; },
    swap(to) {
      const me = to === 'customer';
      if (me === (speaker === 'me')) { main.walk(200); return; }
      speaker = me ? 'me' : 'npc';
      main = me ? new Actor(LOOKS[cast.voice === 'anna' ? 'customer' : 'customerF'], 200, calm, !art.counter, cast.call ? 'phone' : null) : new Actor(LOOKS[look], 200, calm, !art.counter, cast.hold ?? null);
      mount();
    },
    prepare: (urls) => { for (const u of urls) void loadEnvelope(u); },
    stop: () => cancelAnimationFrame(raf),
  };
}
