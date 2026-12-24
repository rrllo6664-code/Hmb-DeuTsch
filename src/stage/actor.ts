/** شخصية مرسومة: وجه بيتحرك مع الصوت، وإيدين، ومزاج. كل الحركة أرقام بتلحق أهدافها بنعومة. */
export type Mood = 'idle' | 'talk' | 'listen' | 'happy' | 'puzzled' | 'hurry' | 'write' | 'read' | 'wave' | 'angry';
export type Hold = 'phone' | 'tray' | 'parcel' | 'clipboard' | 'scanner' | 'mug' | 'glass';
export interface Look {
  skin: string; shade: string; lip: string; hair: string; hairDark: string;
  hairStyle: 'bun' | 'short' | 'curls' | 'bob' | 'long' | 'pony' | 'hijab' | 'bald' | 'cap' | 'helmet';
  /** لون الطاقية أو الحجاب أو الخوذة */ cover?: string; coverDark?: string;
  coat: string; coatShade: string; shirt: string;
  collar: 'coat' | 'jacket' | 'shirt' | 'sweater' | 'vest' | 'apron' | 'blazer' | 'uniform' | 'scrub';
  tie?: string; glasses?: boolean; beard?: boolean; moustache?: boolean; old?: boolean; earrings?: boolean; headset?: boolean; stethoscope?: boolean; stripes?: string;
  tag?: string; brow: string; lash: number; eye?: string;
}
const FAIR = { skin: '#f0c2a0', shade: '#dfa582', lip: '#b9504f' };
const PALE = { skin: '#f6d2b8', shade: '#e4b496', lip: '#c05c5a' };
const TAN = { skin: '#d9a078', shade: '#c2875f', lip: '#a2594a' };
const DEEP = { skin: '#8f5b3e', shade: '#774830', lip: '#6d342b' };
const WARM = { skin: '#cf9a70', shade: '#b67f57', lip: '#9c5546' };
const BROWN = { hair: '#6b3a26', hairDark: '#4e2819', brow: '#54301f' };
const BLACK = { hair: '#23242b', hairDark: '#14151a', brow: '#1d1e24' };
const BLOND = { hair: '#dcae5c', hairDark: '#b98a3f', brow: '#a87a3a' };
const GREY = { hair: '#c9cdd0', hairDark: '#a3a9ad', brow: '#8f9599' };
const RED = { hair: '#c4622d', hairDark: '#994719', brow: '#8f4419' };
const WHITE = { coat: '#ffffff', coatShade: '#d5e2e2' };
const F = { lash: 2.6 };
const M = { lash: 1.8 };
export const LOOKS = {
  pharmacist: { ...FAIR, ...BROWN, ...WHITE, ...F, hairStyle: 'bun', shirt: '#2f8f74', collar: 'coat', tag: 'Fr. Keller', earrings: true, eye: '#3f7d63' },
  colleague: { ...TAN, ...BLACK, ...WHITE, ...M, hairStyle: 'short', shirt: '#4d79a8', collar: 'coat', glasses: true, tag: 'Hr. Vogt' },
  /* الزباين: بتبديل الأدوار */
  customer: { ...WARM, hair: '#1f1a18', hairDark: '#120e0d', brow: '#181312', ...M, hairStyle: 'curls', coat: '#2f4a6b', coatShade: '#22374f', shirt: '#f2c230', collar: 'jacket', beard: true },
  customerF: { ...WARM, ...BLACK, ...F, hairStyle: 'hijab', cover: '#2f8f74', coverDark: '#1f6b56', coat: '#e8d3b4', coatShade: '#cdb48f', shirt: '#7b3b52', collar: 'jacket' },
  receptionist: { ...PALE, ...BLOND, ...F, hairStyle: 'bob', coat: '#4fa3a0', coatShade: '#3a8582', shirt: '#fff', collar: 'scrub', tag: 'Fr. Lang', eye: '#4d7fa8' },
  doctor: { ...FAIR, ...GREY, ...WHITE, ...M, hairStyle: 'short', shirt: '#8fb9d6', collar: 'coat', tie: '#7b3b52', glasses: true, old: true, stethoscope: true, tag: 'Dr. Weber', eye: '#4d7fa8' },
  doctorF: { ...DEEP, ...BLACK, ...WHITE, ...F, hairStyle: 'bun', shirt: '#d8738a', collar: 'coat', stethoscope: true, tag: 'Dr. Weber', earrings: true },
  cashier: { ...TAN, ...BLACK, ...F, hairStyle: 'pony', coat: '#c8402f', coatShade: '#9f2f21', shirt: '#fff', collar: 'shirt', tag: 'Aylin' },
  toolman: { ...FAIR, ...RED, ...M, hairStyle: 'cap', cover: '#d9622b', coverDark: '#a84618', coat: '#8b9a8f', coatShade: '#6f7d73', shirt: '#2f5f55', collar: 'apron', beard: true, tag: 'Hr. Bauer' },
  seller: { ...PALE, ...BLACK, ...F, hairStyle: 'long', coat: '#7b3b52', coatShade: '#5e2a3d', shirt: '#f7e2dc', collar: 'blazer', earrings: true },
  clerk: { ...FAIR, ...GREY, ...F, hairStyle: 'bob', coat: '#8a9aa8', coatShade: '#6c7c8a', shirt: '#fff', collar: 'jacket', glasses: true, old: true, eye: '#4d7fa8' },
  guard: { ...DEEP, ...BLACK, ...M, hairStyle: 'bald', coat: '#22324a', coatShade: '#162235', shirt: '#cfe0f2', collar: 'uniform', tag: 'Security' },
  officer: { ...FAIR, ...BROWN, ...M, hairStyle: 'short', coat: '#cfe0f2', coatShade: '#a9c0d6', shirt: '#fff', collar: 'shirt', tie: '#3b5a78', moustache: true },
  inspector: { ...PALE, ...BROWN, ...M, hairStyle: 'cap', cover: '#1c3f6e', coverDark: '#122b4d', coat: '#1c3f6e', coatShade: '#122b4d', shirt: '#fff', collar: 'uniform', tie: '#c8402f', moustache: true },
  trainstaff: { ...FAIR, ...RED, ...M, hairStyle: 'cap', cover: '#c8402f', coverDark: '#96291b', coat: '#22324a', coatShade: '#162235', shirt: '#fff', collar: 'uniform', tie: '#c8402f' },
  oldlady: { ...PALE, ...GREY, ...F, hairStyle: 'bun', coat: '#a98bc0', coatShade: '#8a6ca3', shirt: '#fff', collar: 'jacket', glasses: true, old: true, earrings: true, eye: '#4d7fa8' },
  foreman: { ...FAIR, ...BLOND, ...M, hairStyle: 'short', coat: '#5b6b72', coatShade: '#465459', shirt: '#f28c28', collar: 'vest', beard: true },
  workmate: { ...PALE, ...RED, ...F, hairStyle: 'curls', coat: '#ffd21f', coatShade: '#d9ab00', shirt: '#fff', collar: 'sweater', earrings: true, eye: '#3f7d63' },
  chief: { ...FAIR, ...BLOND, ...F, hairStyle: 'bob', coat: '#2b4a5e', coatShade: '#1d3645', shirt: '#fff', collar: 'blazer', earrings: true, eye: '#4d7fa8' },
  critic: { ...PALE, ...BROWN, ...M, hairStyle: 'short', coat: '#7fa8bd', coatShade: '#628a9f', shirt: '#fff', collar: 'shirt', glasses: true },
  neighbour: { ...FAIR, ...BROWN, ...F, hairStyle: 'long', coat: '#5f9a72', coatShade: '#477a58', shirt: '#f4e3b8', collar: 'jacket', old: true, eye: '#3f7d63' },
  downstairs: { ...PALE, ...GREY, ...M, hairStyle: 'bald', coat: '#b85c4a', coatShade: '#944535', shirt: '#fff', collar: 'jacket', moustache: true, old: true },
  landlord: { ...FAIR, ...GREY, ...M, hairStyle: 'short', coat: '#46604f', coatShade: '#334a3b', shirt: '#f4e3b8', collar: 'jacket', old: true, moustache: true },
  kitateacher: { ...PALE, ...BROWN, ...F, hairStyle: 'pony', coat: '#e07a5f', coatShade: '#bf5d43', shirt: '#fff', collar: 'sweater', stripes: '#fff', tag: 'Julia', eye: '#3f7d63' },
  teacher: { ...WARM, ...BLACK, ...F, hairStyle: 'hijab', cover: '#7b5ea8', coverDark: '#5c4384', coat: '#2f6f8e', coatShade: '#22566f', shirt: '#fff', collar: 'blazer' },
  operator: { ...DEEP, ...BLACK, ...F, hairStyle: 'curls', coat: '#4fa3a0', coatShade: '#3a8582', shirt: '#fff', collar: 'scrub', headset: true, earrings: true },
  driver: { ...TAN, ...BLACK, ...M, hairStyle: 'cap', cover: '#2f6f8e', coverDark: '#1f5068', coat: '#2f6f8e', coatShade: '#1f5068', shirt: '#ffd21f', collar: 'jacket', beard: true },
  passerby: { ...PALE, ...BLOND, ...M, hairStyle: 'short', coat: '#c79a4b', coatShade: '#a37a31', shirt: '#2f4a6b', collar: 'jacket', eye: '#4d7fa8' },
  waiter: { ...FAIR, ...BLACK, ...M, hairStyle: 'short', coat: '#f7f7f2', coatShade: '#d5d8d0', shirt: '#22322e', collar: 'apron', moustache: true, tag: 'Leon' },
  cyclist: { ...FAIR, ...BROWN, ...M, hairStyle: 'helmet', cover: '#ffd21f', coverDark: '#d9ab00', coat: '#d9482f', coatShade: '#ad321d', shirt: '#22322e', collar: 'jacket', beard: true },
  classmate: { ...TAN, ...BROWN, ...F, hairStyle: 'long', coat: '#8fd0e6', coatShade: '#66aec7', shirt: '#fff', collar: 'sweater', earrings: true },
  friend: { ...DEEP, ...BLACK, ...M, hairStyle: 'curls', coat: '#7fb69a', coatShade: '#5f977b', shirt: '#fff', collar: 'sweater', stripes: '#f7f7f2' },
  baker: { ...PALE, ...BLOND, ...F, hairStyle: 'bun', coat: '#fff', coatShade: '#d9d2c4', shirt: '#8a4b22', collar: 'apron', tag: 'Fr. Kern', eye: '#3f7d63' },
  shopboy: { ...TAN, ...BLACK, ...M, hairStyle: 'short', coat: '#c8402f', coatShade: '#9f2f21', shirt: '#fff', collar: 'shirt', tag: 'Emre' },
  phoneguy: { ...PALE, ...RED, ...M, hairStyle: 'curls', coat: '#5a3f8f', coatShade: '#432d70', shirt: '#fff', collar: 'shirt', tag: 'Tim', eye: '#3f7d63' },
  postman: { ...FAIR, ...GREY, ...M, hairStyle: 'short', coat: '#22324a', coatShade: '#162235', shirt: '#ffd21f', collar: 'shirt', tie: '#ffd21f', moustache: true, old: true, tag: 'Hr. Roth' },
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
  wave: { smile: 1, browL: 4, browR: 4, turnL: 0, turnR: 0, lid: 0.25, tilt: -4, lean: 0, gazeX: 0, gazeY: 0, lx: -44, ly: 158, rx: 88, ry: 52 },
  angry: { smile: -0.8, browL: -2.5, browR: -2.5, turnL: 15, turnR: -15, lid: 0.18, tilt: 0, lean: 7, gazeX: 0, gazeY: 0, ...REST },
  read: { smile: -0.3, browL: 1, browR: 3, turnL: 4, turnR: -6, lid: 0.4, tilt: -5, lean: 7, gazeX: -3, gazeY: 2.6, lx: -52, ly: 156, rx: 40, ry: 160 },
};

const NS = 'http://www.w3.org/2000/svg';
let uid = 0;

/* شو ماسك بإيده: مكان الإيد، وأي إيد مشغولة */
const HOLDS: Record<Hold, { pose: Partial<Pose>; busy: 'l' | 'r' | 'both'; art: string }> = {
  phone: { busy: 'r', pose: { rx: 47, ry: 28 }, art: '<g transform="translate(-6 -10) rotate(12)"><rect x="-7" y="-20" width="13" height="36" rx="3.5" fill="#22322e"/><rect x="-5" y="-17" width="3" height="28" rx="1" fill="#5fc7a4"/></g>' },
  tray: { busy: 'r', pose: { rx: 88, ry: 104 }, art: '<g transform="translate(0 -13)"><ellipse rx="38" ry="7" fill="#aab7bb"/><ellipse cy="-2" rx="38" ry="7" fill="#dfe5e6"/><path d="M-18-24h20v15q0 6-6 6h-8q-6 0-6-6z" fill="#fff"/><path d="M2-19q8 0 6 6-1 4-6 4" fill="none" stroke="#fff" stroke-width="3"/><path d="M12-26h12l-2 22h-8z" fill="#9fd6e4"/></g>' },
  parcel: { busy: 'both', pose: { lx: -48, ly: 160, rx: 48, ry: 160 }, art: '<g><path d="M-46-62h92v74h-92z" fill="#c79a6c"/><path d="M-46-62h92v10h-92z" fill="#d9b182"/><path d="M-9-62H9v74H-9z" fill="#e6cfa4"/><path d="M16-40h24v16H16z" fill="#fff"/><path d="M20-35h15M20-30h10" stroke="#22322e" stroke-width="2"/></g>' },
  clipboard: { busy: 'l', pose: { lx: -30, ly: 150 }, art: '<g transform="translate(6 -22) rotate(-6)"><rect x="-22" y="-28" width="44" height="56" rx="3" fill="#8a6242"/><rect x="-18" y="-22" width="36" height="46" fill="#fff"/><rect x="-8" y="-31" width="16" height="8" rx="2" fill="#aab4b7"/><path d="M-12-12h24M-12-4h24M-12 4h16" stroke="#9fb0b5" stroke-width="2.4"/></g>' },
  scanner: { busy: 'r', pose: { rx: 32, ry: 142 }, art: '<g transform="translate(-3 -22)"><rect x="-13" y="-26" width="27" height="48" rx="4" fill="#22322e"/><rect x="-9" y="-21" width="19" height="22" rx="1.5" fill="#5fc7a4"/><path d="M-7 7h4M-1 7h4M5 7h4M-7 13h4M-1 13h4M5 13h4" stroke="#8fa39d" stroke-width="3"/></g>' },
  mug: { busy: 'r', pose: { rx: 38, ry: 146 }, art: '<g transform="translate(-4 -12)"><path d="M-12-16h24v24q0 6-6 6H-6q-6 0-6-6z" fill="#e07a5f"/><ellipse cy="-16" rx="12" ry="3.2" fill="#5a3a26"/><path d="M-3-24q-4-5 0-10M5-24q-4-5 0-10" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/></g>' },
  glass: { busy: 'r', pose: { rx: 38, ry: 146 }, art: '<g transform="translate(-3 -14)"><path d="M-10-20H10L7 14H-7z" fill="#e8f5f8" opacity=".8"/><path d="M-9-8H9L7 14H-7z" fill="#f28c28"/></g>' },
};

function hair(l: Look): { back: string; front: string } {
  const strand = (d: string, w = 1.8) => `<path d="${d}" fill="none" stroke="${l.hairDark}" stroke-width="${w}" stroke-linecap="round" opacity=".6"/>`;
  const shine = '<path d="M-26-46c8-8 20-10 30-8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".16"/>';
  const fringe = `<path d="M-40 0C-48-38-30-60 2-61c30 0 47 24 38 62-3-20-9-30-17-37-14 9-34 12-47 9-8 6-13 14-16 27z" fill="${l.hair}"/>${strand('M23-36C14-46 4-52-10-54M-24-27c8 1 30-2 47-9')}${shine}`;
  switch (l.hairStyle) {
    case 'bun': return {
      back: `<circle cx="17" cy="-59" r="17" fill="${l.hair}"/><path d="M6-66c5-8 19-9 25 0M4-57c8 6 20 6 28-1" fill="none" stroke="${l.hairDark}" stroke-width="2" stroke-linecap="round"/><path d="M-43 2C-52-40-30-62 0-62s52 22 43 64c-2 10-7 14-11 16l-64 0c-4-2-9-6-11-16z" fill="${l.hairDark}"/>`,
      front: fringe,
    };
    case 'bob': return {
      back: `<path d="M-46 30C-60-20-48-64 0-65s60 45 46 95c-3 10-14 12-20 8h-52c-6 4-17 2-20-8z" fill="${l.hairDark}"/>`,
      front: `<path d="M-37 30c-16-6-14-50-6-66C-34-56-16-65 4-64c30 1 46 26 43 60-1 18-5 30-10 34 0-26-3-46-12-60-12 8-28 10-42 6-10 8-19 24-20 54z" fill="${l.hair}"/>${strand('M25-30C18-44 6-52-8-54')}${shine}`,
    };
    case 'long': return {
      back: `<path d="M-48 78C-62 10-54-64 0-65s62 75 48 143c-12 6-24 4-30-2h-36c-6 6-18 8-30 2z" fill="${l.hairDark}"/>`,
      front: `<path d="M-38 62c-18-20-16-78-6-98C-36-56-18-65 2-64c30 0 48 24 46 58-1 30-4 52-10 68-2-34-2-66-14-92-20 2-36-4-44-14-8 10-16 40-18 106z" fill="${l.hair}"/>${strand('M24-30C10-32-8-36-20-44M-44 0c-2 18 0 36 4 50M46 0c0 18-3 34-6 46')}${shine}`,
    };
    case 'pony': return {
      back: `<path d="M26-46c34-10 42 24 32 56-4 14-10 20-16 22 4-18 2-40-8-54z" fill="${l.hair}"/>${strand('M42-34c12 14 12 38 4 58', 2)}<path d="M-42-2C-50-42-28-62 0-62s50 20 42 60z" fill="${l.hairDark}"/>`,
      front: `<path d="M-40-4C-47-42-26-61 2-61c28 0 45 20 38 57-4-16-9-26-16-33-16-5-36-4-48 2-8 7-13 17-16 31z" fill="${l.hair}"/>${strand('M-22-36c6-10 16-16 28-18M6-37c4-6 12-12 22-13')}${shine}`,
    };
    case 'curls': {
      const c = [[-34, -32, 13], [-27, -47, 15], [-11, -56, 16], [8, -57, 16], [25, -48, 15], [35, -33, 13], [-38, -18, 9], [38, -18, 9]];
      const big = l.lash > 2;
      const low = [[-44, -14, 14], [-46, 6, 13], [-42, 24, 12], [44, -14, 14], [46, 6, 13], [42, 24, 12]];
      return {
        back: `<path d="M-41-8c-6-36 14-52 41-52s47 16 41 52z" fill="${l.hairDark}"/>${big ? low.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r! + 3}" fill="${l.hairDark}"/>`).join('') : ''}`,
        front: c.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${l.hair}"/>`).join('') + strand('M-33-38c10-6 24 6 34-2s22 2 32 0', 2.4),
      };
    }
    case 'hijab': return {
      back: '',
      front: `<path fill-rule="evenodd" d="M-50 14C-60-40-36-70 0-70s60 30 50 84c-3 22-14 40-22 48 4 10 14 18 24 24-30 16-74 16-104 0 10-6 20-14 24-24C-36 54-47 36-50 14zM-35-12C-36 12-24 40 0 45 24 40 36 12 35-12 32-44-32-44-35-12z" fill="${l.cover}"/><path d="M-36-30C-20-48 20-48 36-30M-26 58c14 10 38 10 54 0M-40 78c24 10 54 8 78-2M28 40c10-10 16-24 18-40" fill="none" stroke="${l.coverDark}" stroke-width="2.4" stroke-linecap="round"/><path d="M-30-54c12-10 28-12 42-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".18"/>`,
    };
    case 'bald': return {
      back: '',
      front: `<path d="M-41 2c-5-14-4-24 1-30 1 10 2 18 4 26zM41 2c5-14 4-24-1-30-1 10-2 18-4 26z" fill="${l.hair}"/><path d="M-22-42c10-8 24-10 36-6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".28"/>`,
    };
    case 'cap': return {
      back: `<path d="M-41 4c-6-30 6-46 41-46s47 16 41 46z" fill="${l.hairDark}"/>`,
      front: `<path d="M-40 0c-3-12-2-22 2-28h76c4 6 5 16 2 28-3-8-6-14-9-18h-62c-3 4-6 10-9 18z" fill="${l.hair}"/><path d="M-42-24c-4-34 18-46 42-46s46 12 42 46z" fill="${l.cover}"/><path d="M-46-22q46-16 92 0 6 6-2 8-44-12-88 0-8-2-2-8z" fill="${l.coverDark}"/><circle cy="-46" r="7" fill="#fff" opacity=".85"/>`,
    };
    case 'helmet': return {
      back: `<path d="M-40 2c-5-26 4-40 40-40s45 14 40 40z" fill="${l.hairDark}"/>`,
      front: `<path d="M-46-20C-48-60-24-76 2-76c30 0 48 20 45 56-30-8-62-8-93 0z" fill="${l.cover}"/><path d="M-26-30c0-20 6-32 14-40M0-32v-42M26-30c0-20-4-32-12-40" fill="none" stroke="${l.coverDark}" stroke-width="7" stroke-linecap="round"/><path d="M-41-18c2 26 8 48 26 62M41-18c-2 26-8 48-26 62" fill="none" stroke="#22322e" stroke-width="2.6"/><path d="M-14 45q14 7 28 0" fill="none" stroke="#22322e" stroke-width="3.4"/>`,
    };
    default: return {
      back: `<path d="M-41-2c-7-38 12-56 41-56s48 18 41 56z" fill="${l.hairDark}"/>`,
      front: `<path d="M-40-8c-8-34 8-54 34-55 32-4 54 18 46 54-3-10-6-16-9-20-20 2-40-2-54-12-6 8-12 16-17 33z" fill="${l.hair}"/>${strand('M-20-46c14 8 32 11 48 9', 2)}${shine}`,
    };
  }
}

const HAND_REST = (l: Look) => `<path d="M-15-6c4-7 20-9 27-4 5 3 6 13 1 16-7 4-23 4-28 0-4-3-3-8 0-12z" fill="${l.skin}"/><path d="M3-7l1 9M9-6l1 8M-3-7l0 9" stroke="${l.shade}" stroke-width="1.6" stroke-linecap="round" fill="none"/>`;
const HAND_OPEN = (l: Look) => `<path d="M-9 9C-13 1-10-8-4-10l-2-13c0-4 6-5 7-1l2 11 1-15c0-4 6-4 6 0l1 15 4-12c1-4 7-3 6 1l-3 14 6-7c3-3 7 0 5 3l-9 15c-3 5-7 7-13 7-7 0-13-2-16-9z" fill="${l.skin}"/><path d="M-3-2c5 3 11 3 16 0" fill="none" stroke="${l.shade}" stroke-width="1.6" stroke-linecap="round"/>`;

function body(l: Look): string {
  const dark = l.coatShade;
  const line = (d: string, c = dark, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const vee = (deep: number) => `<path d="M-17 69C-8 82 8 82 17 69L0 ${deep}z" fill="${l.shirt}"/>`;
  const skin = `<path d="M-17 69C-9 80 9 80 17 69l3 4C10 90-10 90-20 73z" fill="${l.skin}"/>`;
  const tie = l.tie ? `<path d="M-5 84h10l3 8-5 6 8 34-11 12-11-12 8-34-5-6z" fill="${l.tie}"/>` : '';
  const collarPts = (c: string) => `<path d="M-19 67l-8 14 17 12 10-10zM19 67l8 14-17 12L0 83z" fill="${c}" stroke="${dark}" stroke-width="1.5" stroke-linejoin="round"/>`;
  const lapels = `<path d="M-18 67c-9 6-14 14-15 22l15 4-6 8L-1 134z" fill="${l.coat}" stroke="${dark}" stroke-width="2" stroke-linejoin="round"/><path d="M18 67c9 6 14 14 15 22l-15 4 6 8L1 134z" fill="${l.coat}" stroke="${dark}" stroke-width="2" stroke-linejoin="round"/>`;
  const parts: Record<Look['collar'], () => string> = {
    coat: () => vee(128) + skin + tie + lapels + line('M0 134v110') + `<circle cx="7" cy="150" r="2.6" fill="${dark}"/>`,
    blazer: () => vee(126) + skin + tie + lapels.replaceAll(l.coat + '"', dark + '"') + line('M0 134v110') + `<circle cx="7" cy="146" r="3" fill="#ffd21f"/>`,
    jacket: () => vee(112) + skin + line('M-18 67c-10 6-14 18-12 34L-2 246h4L30 101c2-16-2-28-12-34L0 112z', dark, 7) + line('M0 112v134', '#c9d3de', 3),
    shirt: () => skin + collarPts(l.coat) + line('M0 88v158') + (tie || [104, 126, 148, 170].map((y) => `<circle cx="0" cy="${y}" r="2.2" fill="#fff" stroke="${dark}"/>`).join('')),
    sweater: () => skin + (l.stripes ? [104, 124, 144, 164, 184, 204].map((y) => `<path d="M-62 ${y}q62 8 124 0" fill="none" stroke="${l.stripes}" stroke-width="7" opacity=".85"/>`).join('') : '') + line('M-22 71C-10 92 10 92 22 71', dark, 6),
    vest: () => skin + collarPts(l.coat) + `<path d="M-26 72c-14 4-24 10-28 16l4 158h42L-4 104zM26 72c14 4 24 10 28 16l-4 158H8L4 104z" fill="${l.shirt}"/><path d="M-51 132h42v13h-42zM9 132h42v13H9z" fill="#f4f7d0"/><path d="M-40 82l10-5v170h-10zM40 82l-10-5v170h10z" fill="#f4f7d0"/>` + line('M0 100v146', dark, 2),
    apron: () => skin + collarPts(l.coat) + `<path d="M-30 74l6 34M30 74l-6 34" stroke="${l.shirt}" stroke-width="8"/><path d="M-36 106h72l12 140H-48z" fill="${l.shirt}"/><path d="M-20 150h40v26q-20 8-40 0z" fill="#fff" opacity=".16"/>`,
    uniform: () => vee(118) + skin + tie + lapels + line('M0 134v110') + `<path d="M-64 88l24-10 4 8-26 11zM64 88L40 78l-4 8 26 11z" fill="#ffd21f"/><circle cx="7" cy="148" r="3" fill="#ffd21f"/><circle cx="7" cy="168" r="3" fill="#ffd21f"/>`,
    scrub: () => `<path d="M-20 68L0 108 20 68C10 82-10 82-20 68z" fill="${l.skin}"/>` + line('M-21 68L0 110 21 68', dark, 5) + line('M18 140h26v24H18z'),
  };
  return `<path d="M-15 38h30v26c0 10-30 10-30 0z" fill="${l.shade}"/>
  <path d="M-76 246V190c-4-60-2-92 20-104 14-7 30-11 41-16 8 9 22 9 30 0 11 5 27 9 41 16 22 12 24 44 20 104v56z" fill="${l.coat}"/>
  <path d="M30 70c12 6 20 10 26 13 22 12 24 47 20 107v56H44c8-60 4-142-14-176z" fill="${dark}" opacity=".75"/>
  ${parts[l.collar]()}
  ${l.stethoscope ? '<path d="M-22 72c-6 30 2 48 14 56M22 72c4 24-2 38-8 50" fill="none" stroke="#3a474b" stroke-width="3.6" stroke-linecap="round"/><circle cx="-7" cy="131" r="6.5" fill="#aab7bb" stroke="#3a474b" stroke-width="2"/>' : ''}
  ${l.tag ? `<g transform="translate(25 121) rotate(3)"><rect x="-19" y="-8" width="39" height="17" rx="3" fill="${l.coat === '#ffffff' ? '#0f3d34' : '#fff'}"/><text x="1" y="4.5" text-anchor="middle" font-family="Barlow, Arial, sans-serif" font-size="8.6" font-weight="700" fill="${l.coat === '#ffffff' ? '#fff' : '#0f3d34'}" direction="ltr">${l.tag}</text></g>` : ''}`;
}

function head(l: Look, id: string): string {
  const h = hair(l);
  const eye = (side: -1 | 1) => `<g transform="translate(${side * 16.5} -4)">
    <clipPath id="${id}e${side}"><ellipse rx="8.6" ry="9.2"/></clipPath>
    <ellipse rx="8.6" ry="9.2" fill="#fff"/>
    <g clip-path="url(#${id}e${side})"><g data-p="iris"><circle r="5.6" fill="${l.eye ?? '#4a2f20'}"/><circle r="3" fill="#15110f"/><circle cx="2" cy="-2.2" r="1.6" fill="#fff"/></g>
    <g data-p="lid"><rect x="-11" y="-30" width="22" height="20" fill="${l.skin}"/><path d="M-10-10.6Q0-13 10-10.6" stroke="#2a1a14" stroke-width="${l.lash}" fill="none"/></g></g>
    <path d="M-8.8-2.6C-6.6-11.4 6.6-11.4 8.8-2.6" fill="none" stroke="#2a1a14" stroke-width="${l.lash}" stroke-linecap="round" data-p="lash"/></g>`;
  return `${h.back}
  <ellipse cx="-39" cy="3" rx="7" ry="10" fill="${l.skin}"/><ellipse cx="39" cy="3" rx="7" ry="10" fill="${l.shade}"/>
  ${l.earrings ? '<circle cx="-40" cy="15" r="2.6" fill="#ffd21f"/><circle cx="40" cy="15" r="2.6" fill="#ffd21f"/>' : ''}
  <clipPath id="${id}f"><path d="M-38-16C-40-56 40-56 38-16 39 14 26 44 0 47-26 44-39 14-38-16z"/></clipPath>
  <path d="M-38-16C-40-56 40-56 38-16 39 14 26 44 0 47-26 44-39 14-38-16z" fill="${l.skin}"/>
  <g clip-path="url(#${id}f)"><path d="M40-50C34-10 30 20-4 50h50z" fill="${l.shade}" opacity=".38"/>
  ${l.beard ? `<path d="M-40-2c4 10 6 14 14 15 8-4 44-4 52 0 8-1 10-5 14-15v54h-80z" fill="${l.hair}"/><ellipse cy="25" rx="15" ry="9.5" fill="${l.skin}"/>` : '<ellipse cx="-25" cy="14" rx="8" ry="5" fill="#e8806e" opacity=".32"/><ellipse cx="25" cy="14" rx="8" ry="5" fill="#e8806e" opacity=".32"/>'}</g>
  <path d="M-2 0c-1 6-4 9-2 11 2 1.6 5 1.6 7 .4" fill="none" stroke="${l.shade}" stroke-width="2.4" stroke-linecap="round"/>
  ${eye(-1)}${eye(1)}
  ${l.old ? `<path d="M-30 12q4 5 3 9M30 12q-4 5-3 9M-14-34q14-4 28 0M-18 20q-4 5-3 10M18 20q4 5 3 10" fill="none" stroke="${l.shade}" stroke-width="1.8" stroke-linecap="round"/>` : ''}
  ${h.front}
  ${l.moustache ? `<path d="M0 17c-6-4-16-2-20 6 8 2 15 1 20-2 5 3 12 4 20 2-4-8-14-10-20-6z" fill="${l.hair}"/>` : ''}
  <path data-p="browL" d="M-9 1.6Q0-3.4 9 1" fill="none" stroke="${l.brow}" stroke-width="${l.beard ? 4.4 : 3.2}" stroke-linecap="round"/>
  <path data-p="browR" d="M-9 1Q0-3.4 9 1.6" fill="none" stroke="${l.brow}" stroke-width="${l.beard ? 4.4 : 3.2}" stroke-linecap="round"/>
  ${l.glasses ? '<g fill="#ffffff22" stroke="#23242b" stroke-width="2.4"><circle cx="-16.5" cy="-3" r="12.5"/><circle cx="16.5" cy="-3" r="12.5"/><path d="M-4-4q4-3 8 0M-29-4l-9-2M29-4l9-2" fill="none"/></g>' : ''}
  ${l.headset ? '<path d="M-46 2C-54-44-30-72 0-72s54 28 46 74" fill="none" stroke="#22322e" stroke-width="5"/><rect x="-52" y="-6" width="13" height="24" rx="5" fill="#22322e"/><rect x="39" y="-6" width="13" height="24" rx="5" fill="#22322e"/><path d="M-46 16q2 22 24 22" fill="none" stroke="#22322e" stroke-width="3"/><circle cx="-20" cy="38" r="4" fill="#22322e"/>' : ''}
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

  constructor(look: Look, x: number, private calm: boolean, private stand = false, private hold: Hold | null = null) {
    this.x = this.goalX = x;
    const id = 'a' + ++uid;
    this.el = document.createElementNS(NS, 'g');
    this.el.innerHTML = `<g data-g="body">${body(look)}</g><g data-g="head">${head(look, id)}</g>`;
    this.arms = document.createElementNS(NS, 'g');
    const held = hold && HOLDS[hold];
    const item = (on: boolean) => (held && on ? `<g data-item>${held.art}</g>` : '');
    this.arms.innerHTML = (hold === 'parcel' ? `<g transform="translate(0 150)">${held!.art}</g>` : '') + [0, 1].map((i) => `<path data-s="${i}" fill="none" stroke="${look.coatShade}" stroke-width="31" stroke-linecap="round" stroke-linejoin="round"/><path data-s="${i}" fill="none" stroke="${look.coat}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/><g data-h="${i}">${hold !== 'parcel' ? item(held?.busy === (i ? 'r' : 'l')) : ''}<g data-k="rest">${HAND_REST(look)}</g><g data-k="open" style="opacity:0">${HAND_OPEN(look)}</g>${i ? '<g data-k="pen" style="opacity:0"><path d="M2 6L18-24" stroke="#0f3d34" stroke-width="4" stroke-linecap="round"/><path d="M2 6l-2 5" stroke="#10211d" stroke-width="2.4" stroke-linecap="round"/></g>' : ''}</g>`).join('');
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
    if (talk && (this.mood === 'hurry' || this.mood === 'angry')) { const k = this.mood === 'angry' ? 13 : 4; target.turnL = k; target.turnR = -k; target.browL = target.browR = 0; target.smile = 0; }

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
      if (this.mood === 'wave') target.rx += Math.sin(t * 9) * 12;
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
    /* واقف بلا طاولة: الإيدين نازلين. وإذا ماسك شي، هالإيد مشغولة. */
    if (this.stand) {
      if (target.lx === REST.lx && target.ly === REST.ly) { target.lx = -72; target.ly = 206; }
      if (target.rx === REST.rx && target.ry === REST.ry) { target.rx = 72; target.ry = 206; }
    }
    if (this.hold) {
      const h = HOLDS[this.hold];
      const right = { x: target.rx, y: target.ry };
      if (h.busy === 'r' && right.y < 130 && target.ly > 130) { target.lx = -right.x; target.ly = right.y; }
      if (h.busy === 'both') { target.lx = h.pose.lx!; target.ly = h.pose.ly!; }
      Object.assign(target, h.pose);
      if (this.hold === 'phone') target.tilt += 4;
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
    const held = this.hold && this.hold !== 'parcel' && HOLDS[this.hold].busy === (i ? 'r' : 'l');
    const raised = hy < 140 && !held;
    const h = this.hands[i]!;
    h.setAttribute('transform', `translate(${f1(hx)} ${f1(hy)}) scale(${s} 1) rotate(${raised ? -4 : 0})`);
    const mode = raised ? 'open' : 'rest';
    if (h.dataset.mode !== mode + this.mood) {
      h.dataset.mode = mode + this.mood;
      h.querySelectorAll<SVGElement>('[data-k]').forEach((n) => { n.style.opacity = n.dataset.k === mode || (n.dataset.k === 'pen' && this.mood === 'write') ? '1' : '0'; });
    }
  }
}
