/** شخصية مرسومة: وجه بيتحرك مع الصوت، وإيدين، ومزاج. كل الحركة أرقام بتلحق أهدافها بنعومة. */
export type Mood = 'idle' | 'talk' | 'listen' | 'happy' | 'puzzled' | 'hurry' | 'write' | 'read';
export interface Look {
  skin: string; shade: string; lip: string; hair: string; hairDark: string; hairStyle: 'bun' | 'short' | 'curls';
  coat: string; coatShade: string; shirt: string; collar: 'coat' | 'jacket'; glasses?: boolean; beard?: boolean; tag?: string; brow: string; lash: number;
}
export const LOOKS = {
  pharmacist: { skin: '#f0c2a0', shade: '#dfa582', lip: '#b9504f', hair: '#6b3a26', hairDark: '#4e2819', hairStyle: 'bun', coat: '#ffffff', coatShade: '#d5e2e2', shirt: '#2f8f74', collar: 'coat', tag: 'Fr. Keller', brow: '#54301f', lash: 2.6 },
  colleague: { skin: '#d9a078', shade: '#c2875f', lip: '#a2594a', hair: '#23242b', hairDark: '#14151a', hairStyle: 'short', coat: '#ffffff', coatShade: '#d5e2e2', shirt: '#4d79a8', collar: 'coat', glasses: true, tag: 'Hr. Vogt', brow: '#1d1e24', lash: 1.8 },
  customer: { skin: '#cf9a70', shade: '#b67f57', lip: '#9c5546', hair: '#1f1a18', hairDark: '#120e0d', hairStyle: 'curls', coat: '#2f4a6b', coatShade: '#22374f', shirt: '#f2c230', collar: 'jacket', beard: true, brow: '#181312', lash: 1.8 },
} satisfies Record<string, Look>;
export type LookId = keyof typeof LOOKS;

interface Pose { smile: number; browL: number; browR: number; turnL: number; turnR: number; lid: number; tilt: number; lean: number; gazeX: number; gazeY: number; lx: number; ly: number; rx: number; ry: number }
/* الإيدين بالنسبة لنص الجسم: مرتاحة عالطاولة */
const REST = { lx: -44, ly: 158, rx: 44, ry: 158 };
const POSES: Record<Mood, Pose> = {
  idle: { smile: 0.4, browL: 0, browR: 0, turnL: 0, turnR: 0, lid: 0.12, tilt: 0, lean: 0, gazeX: 0, gazeY: 0, ...REST },
  talk: { smile: 0.25, browL: 1.5, browR: 1.5, turnL: 0, turnR: 0, lid: 0.08, tilt: 0, lean: 2, gazeX: 0, gazeY: 0, ...REST },
  listen: { smile: 0.35, browL: 3, browR: 3, turnL: -3, turnR: 3, lid: 0, tilt: 5, lean: 5, gazeX: 0, gazeY: 0.4, ...REST },
  happy: { smile: 1, browL: 3.5, browR: 3.5, turnL: 0, turnR: 0, lid: 0.3, tilt: -3, lean: 1, gazeX: 0, gazeY: 0, ...REST },
  puzzled: { smile: -0.45, browL: 5, browR: -1.5, turnL: -8, turnR: -9, lid: 0.1, tilt: -8, lean: 3, gazeX: 0, gazeY: 0, lx: -36, ly: 158, rx: 66, ry: 96 },
  hurry: { smile: -0.15, browL: -0.5, browR: -0.5, turnL: 7, turnR: -7, lid: 0.22, tilt: 2, lean: 0, gazeX: 0, gazeY: 0, ...REST },
  write: { smile: 0, browL: 0, browR: 0, turnL: 3, turnR: -3, lid: 0.45, tilt: 3, lean: 7, gazeX: 0.6, gazeY: 2.6, lx: -44, ly: 160, rx: 16, ry: 160 },
  read: { smile: -0.3, browL: 1, browR: 3, turnL: 4, turnR: -6, lid: 0.4, tilt: -5, lean: 7, gazeX: -3, gazeY: 2.6, lx: -52, ly: 156, rx: 40, ry: 160 },
};

const NS = 'http://www.w3.org/2000/svg';
let uid = 0;

function hair(l: Look): { back: string; front: string } {
  if (l.hairStyle === 'bun') {
    return {
      back: `<circle cx="17" cy="-59" r="17" fill="${l.hair}"/><path d="M6-66c5-8 19-9 25 0M4-57c8 6 20 6 28-1" fill="none" stroke="${l.hairDark}" stroke-width="2" stroke-linecap="round"/><path d="M-43 2C-52-40-30-62 0-62s52 22 43 64c-2 10-7 14-11 16l-64 0c-4-2-9-6-11-16z" fill="${l.hairDark}"/>`,
      front: `<path d="M-40 0C-48-38-30-60 2-61c30 0 47 24 38 62-3-20-9-30-17-37-14 9-34 12-47 9-8 6-13 14-16 27z" fill="${l.hair}"/><path d="M23-36C14-46 4-52-10-54M-24-27c8 1 30-2 47-9" fill="none" stroke="${l.hairDark}" stroke-width="1.8" stroke-linecap="round" opacity=".6"/><path d="M-26-46c8-8 20-10 30-8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".16"/>`,
    };
  }
  if (l.hairStyle === 'curls') {
    const c = [[-34, -32, 13], [-27, -47, 15], [-11, -56, 16], [8, -57, 16], [25, -48, 15], [35, -33, 13], [-38, -18, 9], [38, -18, 9]];
    return {
      back: `<path d="M-41-8c-6-36 14-52 41-52s47 16 41 52z" fill="${l.hairDark}"/>`,
      front: c.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${l.hair}"/>`).join('') + `<path d="M-33-38c10-6 24 6 34-2s22 2 32 0" fill="none" stroke="${l.hairDark}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`,
    };
  }
  return {
    back: `<path d="M-41-2c-7-38 12-56 41-56s48 18 41 56z" fill="${l.hairDark}"/>`,
    front: `<path d="M-40-8c-8-34 8-54 34-55 32-4 54 18 46 54-3-10-6-16-9-20-20 2-40-2-54-12-6 8-12 16-17 33z" fill="${l.hair}"/><path d="M-20-46c14 8 32 11 48 9" fill="none" stroke="${l.hairDark}" stroke-width="2" stroke-linecap="round" opacity=".7"/>`,
  };
}

const HAND_REST = (l: Look) => `<path d="M-15-6c4-7 20-9 27-4 5 3 6 13 1 16-7 4-23 4-28 0-4-3-3-8 0-12z" fill="${l.skin}"/><path d="M3-7l1 9M9-6l1 8M-3-7l0 9" stroke="${l.shade}" stroke-width="1.6" stroke-linecap="round" fill="none"/>`;
const HAND_OPEN = (l: Look) => `<path d="M-9 9C-13 1-10-8-4-10l-2-13c0-4 6-5 7-1l2 11 1-15c0-4 6-4 6 0l1 15 4-12c1-4 7-3 6 1l-3 14 6-7c3-3 7 0 5 3l-9 15c-3 5-7 7-13 7-7 0-13-2-16-9z" fill="${l.skin}"/><path d="M-3-2c5 3 11 3 16 0" fill="none" stroke="${l.shade}" stroke-width="1.6" stroke-linecap="round"/>`;

function body(l: Look, id: string): string {
  const open = l.collar === 'coat';
  return `
  <path d="M-15 38h30v26c0 10-30 10-30 0z" fill="${l.shade}"/>
  <path d="M-76 190c-4-60-2-92 20-104 14-7 30-11 41-16 8 9 22 9 30 0 11 5 27 9 41 16 22 12 24 44 20 104z" fill="${l.coat}"/>
  <path d="M30 70c12 6 20 10 26 13 22 12 24 47 20 107H44c8-40 4-86-14-120z" fill="${l.coatShade}" opacity=".75"/>
  <path d="M-17 69C-8 82 8 82 17 69L0 ${open ? 128 : 112}z" fill="${l.shirt}"/>
  <path d="M-17 69C-9 80 9 80 17 69l3 4C10 90-10 90-20 73z" fill="${l.skin}"/>
  ${open
    ? `<path d="M-18 68l-13 20 14 5-5 8L0 132l0 58" fill="none"/><path d="M-18 67c-9 6-14 14-15 22l15 4-6 8L-1 134z" fill="${l.coat}" stroke="${l.coatShade}" stroke-width="2" stroke-linejoin="round"/><path d="M18 67c9 6 14 14 15 22l-15 4 6 8L1 134z" fill="${l.coat}" stroke="${l.coatShade}" stroke-width="2" stroke-linejoin="round"/><path d="M0 134v56" stroke="${l.coatShade}" stroke-width="2"/><circle cx="7" cy="150" r="2.6" fill="${l.coatShade}"/>`
    : `<path d="M-18 67c-10 6-14 18-12 34L-2 190h4L30 101c2-16-2-28-12-34L0 112z" fill="none" stroke="${l.coatShade}" stroke-width="7" stroke-linejoin="round"/><path d="M0 112v78" stroke="#c9d3de" stroke-width="3" stroke-dasharray="3 3"/>`}
  ${l.tag ? `<g transform="translate(25 121) rotate(3)"><rect x="-19" y="-8" width="39" height="17" rx="3" fill="#0f3d34"/><text x="1" y="4.5" text-anchor="middle" font-family="Barlow, Arial, sans-serif" font-size="8.6" font-weight="700" fill="#fff" direction="ltr">${l.tag}</text></g>` : ''}
  <g data-id="${id}"></g>`;
}

function head(l: Look, id: string): string {
  const h = hair(l);
  const eye = (side: -1 | 1) => `<g transform="translate(${side * 16.5} -4)">
    <clipPath id="${id}e${side}"><ellipse rx="8.6" ry="9.2"/></clipPath>
    <ellipse rx="8.6" ry="9.2" fill="#fff"/>
    <g clip-path="url(#${id}e${side})"><g data-p="iris"><circle r="5.6" fill="${l.hairStyle === 'bun' ? '#3f7d63' : '#4a2f20'}"/><circle r="3" fill="#15110f"/><circle cx="2" cy="-2.2" r="1.6" fill="#fff"/></g>
    <g data-p="lid"><rect x="-11" y="-30" width="22" height="20" fill="${l.skin}"/><path d="M-10-10.6Q0-13 10-10.6" stroke="#2a1a14" stroke-width="${l.lash}" fill="none"/></g></g>
    <path d="M-8.8-2.6C-6.6-11.4 6.6-11.4 8.8-2.6" fill="none" stroke="#2a1a14" stroke-width="${l.lash}" stroke-linecap="round" data-p="lash"/></g>`;
  return `${h.back}
  <ellipse cx="-39" cy="3" rx="7" ry="10" fill="${l.skin}"/><ellipse cx="39" cy="3" rx="7" ry="10" fill="${l.shade}"/>
  ${l.hairStyle === 'bun' ? '<circle cx="-40" cy="15" r="2.6" fill="#ffd21f"/><circle cx="40" cy="15" r="2.6" fill="#ffd21f"/>' : ''}
  <clipPath id="${id}f"><path d="M-38-16C-40-56 40-56 38-16 39 14 26 44 0 47-26 44-39 14-38-16z"/></clipPath>
  <path d="M-38-16C-40-56 40-56 38-16 39 14 26 44 0 47-26 44-39 14-38-16z" fill="${l.skin}"/>
  <g clip-path="url(#${id}f)"><path d="M40-50C34-10 30 20-4 50h50z" fill="${l.shade}" opacity=".38"/>
  ${l.beard ? `<path d="M-40-2c4 10 6 14 14 15 8-4 44-4 52 0 8-1 10-5 14-15v54h-80z" fill="${l.hair}"/><ellipse cy="25" rx="15" ry="9.5" fill="${l.skin}"/>` : '<ellipse cx="-25" cy="14" rx="8" ry="5" fill="#e8806e" opacity=".32"/><ellipse cx="25" cy="14" rx="8" ry="5" fill="#e8806e" opacity=".32"/>'}</g>
  <path d="M-2 0c-1 6-4 9-2 11 2 1.6 5 1.6 7 .4" fill="none" stroke="${l.shade}" stroke-width="2.4" stroke-linecap="round"/>
  ${eye(-1)}${eye(1)}
  ${h.front}
  <path data-p="browL" d="M-9 1.6Q0-3.4 9 1" fill="none" stroke="${l.brow}" stroke-width="${l.beard ? 4.4 : 3.2}" stroke-linecap="round"/>
  <path data-p="browR" d="M-9 1Q0-3.4 9 1.6" fill="none" stroke="${l.brow}" stroke-width="${l.beard ? 4.4 : 3.2}" stroke-linecap="round"/>
  ${l.glasses ? '<g fill="#ffffff22" stroke="#23242b" stroke-width="2.4"><circle cx="-16.5" cy="-3" r="12.5"/><circle cx="16.5" cy="-3" r="12.5"/><path d="M-4-4q4-3 8 0M-29-4l-9-2M29-4l9-2" fill="none"/></g>' : ''}
  <g transform="translate(0 25)"><clipPath id="${id}m"><path data-p="mouthClip"/></clipPath><path data-p="mouth" fill="#5a1f22"/><g clip-path="url(#${id}m)"><ellipse data-p="tongue" rx="9" ry="6" fill="#d9706c"/><rect data-p="teeth" x="-14" width="28" height="6" rx="2" fill="#fff"/></g><path data-p="lips" fill="none" stroke="${l.lip}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}

const f1 = (x: number) => x.toFixed(1);

export class Actor {
  readonly el: SVGGElement;
  /** الإيدين بطبقة فوق الطاولة */
  readonly arms: SVGGElement;
  x: number;
  private goalX: number;
  private mood: Mood = 'idle';
  private pose: Pose = { ...POSES.idle };
  private back: { mood: Mood; at: number } | null = null;
  private t = Math.random() * 20;
  private blinkAt = 1 + Math.random() * 2;
  private blink = 0;
  private mouth = { open: 0, wide: 0 };
  private energy = 0;
  private gesture = { hand: 0, until: 0, next: 0 };
  private glance = { x: 0, until: 0, next: 2 };
  private nodAt = 1.4;
  private parts = new Map<string, SVGElement[]>();
  private bodyEl: SVGElement;
  private headEl: SVGElement;
  private sleeves: SVGPathElement[][] = [];
  private hands: SVGElement[] = [];

  constructor(look: Look, x: number, private calm: boolean) {
    this.x = this.goalX = x;
    const id = 'a' + ++uid;
    this.el = document.createElementNS(NS, 'g');
    this.el.innerHTML = `<g data-g="body">${body(look, id)}</g><g data-g="head">${head(look, id)}</g>`;
    this.arms = document.createElementNS(NS, 'g');
    this.arms.innerHTML = [0, 1].map((i) => `<path data-s="${i}" fill="none" stroke="${look.coatShade}" stroke-width="31" stroke-linecap="round" stroke-linejoin="round"/><path data-s="${i}" fill="none" stroke="${i ? look.coat : look.coat}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/><g data-h="${i}"><g data-k="rest">${HAND_REST(look)}</g><g data-k="open" style="opacity:0">${HAND_OPEN(look)}</g>${i ? '<g data-k="pen" style="opacity:0"><path d="M2 6L18-24" stroke="#0f3d34" stroke-width="4" stroke-linecap="round"/><path d="M2 6l-2 5" stroke="#10211d" stroke-width="2.4" stroke-linecap="round"/></g>' : ''}</g>`).join('');
    this.el.querySelectorAll<SVGElement>('[data-p]').forEach((n) => { const k = n.dataset.p!; this.parts.set(k, [...(this.parts.get(k) ?? []), n]); });
    this.bodyEl = this.el.querySelector('[data-g=body]')!;
    this.headEl = this.el.querySelector('[data-g=head]')!;
    this.sleeves = [0, 1].map((i) => [...this.arms.querySelectorAll<SVGPathElement>(`[data-s="${i}"]`)]);
    this.hands = [0, 1].map((i) => this.arms.querySelector<SVGElement>(`[data-h="${i}"]`)!);
    this.step(0, null);
  }

  set(mood: Mood): void { this.back = null; this.mood = mood; }
  /** مزاج لحظي، وبعده بيرجع */
  flash(mood: Mood, seconds: number, then: Mood = this.back?.mood ?? this.mood): void { this.back = { mood: then, at: this.t + seconds }; this.mood = mood; }
  walk(x: number): void { this.goalX = x; if (this.calm) this.x = x; }

  /** talk: التم من الصوت، أو null إذا ساكت. asking: نص السؤال قرّب يخلص. */
  step(dt: number, talk: { open: number; hiss: number; asking: boolean } | null): void {
    this.t += dt;
    const t = this.t;
    if (this.back && t >= this.back.at) { this.mood = this.back.mood; this.back = null; }
    const target: Pose = { ...POSES[talk && !['write', 'read'].includes(this.mood) ? 'talk' : this.mood] };
    if (talk && this.mood === 'hurry') { target.turnL = 4; target.turnR = -4; target.smile = 0; }

    if (!this.calm) {
      /* نظرة سريعة لبعيد كل كم ثانية: وجه ثابت بيخوّف */
      if (t > this.glance.next) {
        const far = this.mood === 'hurry' ? 4.4 : 2.2;
        this.glance = { x: (Math.random() < 0.5 ? -1 : 1) * far, until: t + (this.mood === 'hurry' ? 0.7 : 0.35), next: t + (this.mood === 'hurry' ? 1.8 : 3.5) + Math.random() * 2.5 };
      }
      if (t < this.glance.until && !talk && this.mood !== 'write' && this.mood !== 'read') target.gazeX += this.glance.x;
      target.tilt += Math.sin(t * 0.9) * 1.1;
      target.lean += Math.sin(t * 0.55) * 0.8;
      if (this.mood === 'listen' && !talk) {
        if (t > this.nodAt + 0.5) this.nodAt = t + 1.6 + Math.random() * 2;
        else if (t > this.nodAt) target.lean += Math.sin((t - this.nodAt) * Math.PI * 4) * 4;
      }
      if (this.mood === 'happy') target.lean += Math.sin(t * 9) * 1.6;
      if (this.mood === 'write') { target.rx += Math.sin(t * 13) * 4 + (((t * 9) % 24) - 12); target.ry += Math.cos(t * 17) * 1.6; }
      if (this.mood === 'hurry' && !talk) target.ry -= Math.max(0, Math.sin(t * 15)) * 6;
      if (this.mood === 'puzzled') target.rx += Math.sin(t * 5) * 3;
      if (talk) {
        this.energy += (talk.open - this.energy) * Math.min(1, dt * 14);
        target.lean += this.energy * 4;
        target.browL += this.energy * 2.5;
        target.browR += this.energy * 2.5;
        /* إيد بترتفع مع بداية كل دفعة كلام */
        if (t > this.gesture.next && talk.open > 0.35) this.gesture = { hand: this.gesture.hand ? 0 : 1, until: t + 0.75 + Math.random() * 0.5, next: t + 1.5 + Math.random() * 0.8 };
        if (t < this.gesture.until) { if (this.gesture.hand) { target.rx = 74; target.ry = 112; } else { target.lx = -74; target.ly = 116; } }
      }
    }
    if (talk?.asking) { target.browL += 4; target.browR += 4; target.tilt += 6; target.smile = 0.4; }

    /* كل رقم بيلحق هدفه، والعيون أسرع من الراس */
    const p = this.pose;
    const k = dt === 0 ? 1 : 1 - Math.exp(-dt * 9);
    const quick = dt === 0 ? 1 : 1 - Math.exp(-dt * 26);
    (Object.keys(p) as (keyof Pose)[]).forEach((key) => { p[key] += (target[key] - p[key]) * (key.startsWith('gaze') || (key === 'rx' && this.mood === 'write') ? quick : k); });
    this.x += (this.goalX - this.x) * (dt === 0 ? 1 : 1 - Math.exp(-dt * 4));
    const step = Math.abs(this.goalX - this.x) > 3 && !this.calm ? Math.abs(Math.sin(t * 9)) * 5 : 0;

    if (!this.calm) {
      if (t > this.blinkAt) { this.blinkAt = t + 2 + Math.random() * 3; this.blink = 1; }
      this.blink = Math.max(0, this.blink - dt * 7);
    }
    const lid = Math.min(1, p.lid + Math.sin(Math.min(1, this.blink) * Math.PI) * 1.2);

    /* التم: بيفتح بسرعة وبيسكّر أبطأ، متل الحقيقة */
    const goal = talk?.open ?? 0;
    this.mouth.open += (goal - this.mouth.open) * (dt === 0 ? 1 : 1 - Math.exp(-dt * (goal > this.mouth.open ? 38 : 24)));
    this.mouth.wide += ((talk?.hiss ?? 0) - this.mouth.wide) * (dt === 0 ? 1 : 1 - Math.exp(-dt * 30));

    this.el.setAttribute('transform', `translate(${f1(this.x)} ${f1(104 - step)})`);
    this.arms.setAttribute('transform', `translate(${f1(this.x)} ${f1(104 - step)})`);
    const breath = this.calm ? 0 : Math.sin(t * 1.7);
    this.bodyEl.setAttribute('transform', `translate(0 ${f1(p.lean * 0.35)}) scale(1 ${(1 + breath * 0.006).toFixed(4)})`);
    this.headEl.setAttribute('transform', `translate(${f1(p.tilt * 0.35)} ${f1(9 + p.lean * 0.9 + breath * 0.7)}) rotate(${f1(p.tilt)} 0 46) scale(1.09)`);
    const put = (name: string, value: string) => this.parts.get(name)!.forEach((n) => n.setAttribute('transform', value));
    put('iris', `translate(${f1(p.gazeX)} ${f1(p.gazeY)})`);
    put('lid', `translate(0 ${f1(lid * 19)})`);
    this.parts.get('lash')!.forEach((n) => { n.style.opacity = lid > 0.45 ? '0' : '1'; });
    put('browL', `translate(-17 ${f1(-20 - p.browL)}) rotate(${f1(p.turnL)})`);
    put('browR', `translate(17 ${f1(-20 - p.browR)}) rotate(${f1(p.turnR)})`);
    this.drawMouth(p.smile);
    this.drawArm(0, p.lx, p.ly + breath * 0.4);
    this.drawArm(1, p.rx, p.ry + breath * 0.4);
  }

  private drawMouth(smile: number): void {
    const { open, wide } = this.mouth;
    const w = 11.5 + smile * 3.5 + wide * 3 - open * (1 - wide) * 2.2;
    const side = -smile * 3.4;
    const top = 1 + smile * 1.6 - open * 4;
    const low = 1.5 + smile * 5.5 + open * 15;
    const shown = open > 0.05 || smile > 0.75;
    const low2 = shown ? Math.max(low, top + 3) : top;
    const d = `M${f1(-w)} ${f1(side)}Q0 ${f1(top * 2 - side)} ${f1(w)} ${f1(side)}Q0 ${f1(low2 * 2 - side)} ${f1(-w)} ${f1(side)}Z`;
    const set = (k: string, v: string) => this.parts.get(k)![0]!.setAttribute('d', v);
    set('mouth', d);
    set('mouthClip', d);
    set('lips', shown ? d : `M${f1(-w)} ${f1(side)}Q0 ${f1((1 + smile * 4) * 2 - side)} ${f1(w)} ${f1(side)}`);
    this.parts.get('teeth')![0]!.setAttribute('y', f1(top - 1.5));
    this.parts.get('tongue')![0]!.setAttribute('cy', f1(low2 + 1));
  }

  /** كتف وكوع وإيد: الكوع محسوب من مكان الإيد */
  private drawArm(i: 0 | 1, hx: number, hy: number): void {
    const s = i ? 1 : -1;
    const sx = s * 58;
    const sy = 104;
    const up = 46;
    const low = 52;
    const dx = hx - sx;
    const dy = hy - sy;
    const d = Math.min(up + low - 0.5, Math.max(12, Math.hypot(dx, dy)));
    const a = Math.atan2(dy, dx);
    const b = Math.acos(Math.max(-1, Math.min(1, (up * up + d * d - low * low) / (2 * up * d))));
    const e = a + (i ? -b : b);
    const ex = sx + Math.cos(e) * up;
    const ey = sy + Math.sin(e) * up;
    const path = `M${f1(sx)} ${sy}Q${f1(ex)} ${f1(ey)} ${f1(hx - (hx - ex) * 0.2)} ${f1(hy - (hy - ey) * 0.2)}`;
    this.sleeves[i]!.forEach((n) => n.setAttribute('d', path));
    const raised = hy < 140;
    const h = this.hands[i]!;
    h.setAttribute('transform', `translate(${f1(hx)} ${f1(hy)}) scale(${s} 1) rotate(${raised ? -4 : 0})`);
    const mode = raised ? 'open' : 'rest';
    if (h.dataset.mode !== mode + this.mood) {
      h.dataset.mode = mode + this.mood;
      h.querySelectorAll<SVGElement>('[data-k]').forEach((n) => { n.style.opacity = n.dataset.k === mode || (n.dataset.k === 'pen' && this.mood === 'write') ? '1' : '0'; });
    }
  }
}
