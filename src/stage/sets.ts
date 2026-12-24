/**
 * ديكور كل مكان. back ورا الشخصية، front قدامها (طاولة مثلًا). الرسم 400×300، والأطراف بتمتد 100 زيادة كل جهة.
 * counter: الشخص واقف ورا طاولة وإيديه عليها. بلاها واقف قدامك.
 */
export interface SetArt { name: string; counter: boolean; back: string; front: string; props?: string }

const DARK = '#0f3d34';
const R = (x: number, y: number, w: number, h: number, fill: string, rx = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${rx ? ` rx="${rx}"` : ''} ${more}/>`;
const C = (x: number, y: number, r: number, fill: string, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const P = (d: string, fill: string, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const L = (d: string, stroke: string, w = 2, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const T = (x: number, y: number, text: string, size: number, fill: string, anchor = 'start') => `<text x="${x}" y="${y}" font-family="Barlow, Arial, sans-serif" font-weight="700" font-size="${size}" fill="${fill}" text-anchor="${anchor}" direction="ltr">${text}</text>`;
const wall = (c: string) => R(-100, -60, 600, 420, c);
const band = (y: number, h: number, c: string, more = '') => R(-100, y, 600, h, c, 0, more);
const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
/** ضو الشباك: خطين مايلين فوق كل شي */
const light = P('M-20 -20h140L10 300H-100V160z', '#fff', 'opacity=".16"') + P('M170-20h44L104 300H54z', '#fff', 'opacity=".1"');
const sign = (text: string, color: string, mark = '') => band(-60, 102, color) + mark + T(mark ? 52 : 18, 28, text, 20, '#fff') + band(42, 10, '#10211d', 'opacity=".13"');
const counter = (top: string, edge: string, front: string) => band(254, 90, front) + band(248, 14, top) + band(261, 4, edge) + band(248, 3, '#fff', 'opacity=".55"');
const screen = (x = 352, glow = '#5fc7a4') => `<g transform="translate(${x} 254)">${R(-33, -46, 60, 38, '#22322e', 5)}${R(-27, -41, 48, 27, glow, 1)}${L('M-21-34h22M-21-27h32M-21-20h15', DARK, 3)}${P('M-10-8h14l3 9h-20z', '#22322e')}</g>`;
const plant = (x: number, y: number, s = 1, pot = '#e07a5f') => `<g transform="translate(${x} ${y}) scale(${s})">${P('M0-14C-26-22-30-52-22-62c14 8 20 26 22 44zM0-14C24-24 32-46 26-58 10-50 2-34 0-14zM0-12C-8-40-4-66 4-78c10 20 8 44-2 64z', '#3f8f6b')}${L('M0-14C-10-30-16-44-20-54M0-14c8-14 16-28 22-38M0-14c0-20 2-40 4-56', '#2b6b4f', 1.6)}${P('M-15-14h30l-4 26h-22z', pot)}${P('M-17-16h34v7h-34z', '#fff', 'opacity=".25"')}</g>`;
const jar = (x: number) => `<g transform="translate(${x} 254)">${P('M-15-26q15-6 30 0v26h-30z', '#9fd6e4', 'opacity=".85"')}<ellipse cy="-27" rx="15" ry="4" fill="#d7f0f5"/>${C(-6, -7, 4.4, '#e07a5f')}${C(5, -6, 4.4, '#e07a5f')}${C(0, -13, 4.4, '#ffd21f')}${C(9, -15, 4, '#ffd21f')}</g>`;
const papers = (x: number) => `<g transform="translate(${x} 254)">${P('M-24-4l44-3 4 7-46 3z', '#cfd8dc')}${P('M-22-9l44-3 3 8-46 3z', '#fff')}${L('M-14-7l26-2', '#9fb0b5', 1.6)}</g>`;
const clock = (x: number, y: number) => C(x, y, 17, '#fff', 'stroke="#22322e" stroke-width="4"') + L(`M${x} ${y}v-10M${x} ${y}l7 4`, '#22322e', 2.4);
const frame = (x: number, y: number, w: number, h: number, inner: string, edge = '#fff') => R(x, y, w, h, edge, 2) + `<svg x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;
const scenery = R(0, 0, 100, 100, '#bfe1ee') + C(74, 26, 11, '#ffe28a') + P('M0 70L30 34 54 62 72 44l28 30v26H0z', '#7fb69a') + P('M0 82q30-14 100-4v22H0z', '#4f8f7a');
const abstract = R(0, 0, 100, 100, '#f4e3b8') + C(36, 40, 26, '#e07a5f') + P('M50 100V52h40v48z', '#2f6f8e') + C(70, 34, 12, '#ffd21f');
const pane = (x: number, y: number, w: number, h: number, sky: string, view = '') => R(x - 5, y - 5, w + 10, h + 10, '#fff', 3) + `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${R(0, 0, w, h, sky)}${view}${P(`M0 ${h}L${w * 0.7} 0h${w * 0.18}L${w * 0.2} ${h}z`, '#fff', 'opacity=".22"')}</svg>` + R(x + w / 2 - 2, y, 4, h, '#fff');
const skyline = (h: number, c: string) => P(`M0 ${h}V${h - 38}h22v-14h20v26h14v-40h26v30h16v-12h24v22h18v-34h22v60z`, c);

const BOXES = ['#e07a5f', '#f2c230', '#5b9bb5', '#f7f7f2', '#7fb69a', '#c9d9e6', '#d8738a', '#f4e3b8', '#4f8f7a'];
function shelf(y: number, seed: number, wood = '#b98a5e', palette = BOXES): string {
  let out = '';
  let x = -96;
  let i = seed;
  while (x < 490) {
    i = (i * 37 + 11) % 101;
    const w = 13 + (i % 15);
    const h = 17 + (i % 14);
    const c = palette[i % palette.length]!;
    if (i % 4 === 0) out += P(`M${x + 3} ${y}v-${h - 6}q0-4 4-5v-5h7v5q4 1 4 5v${h - 6}z`, c) + R(x + 3, y - h + 14, 15, 6, '#fff', 0, 'opacity=".75"');
    else out += R(x, y - h, w, h, c, 1.5) + R(x + 2.5, y - h + 5, w - 5, 3.5, '#fff', 0, 'opacity=".7"') + R(x + w - 3, y - h, 3, h, DARK, 0, 'opacity=".12"');
    x += w + (i % 5 === 0 ? 12 : 3) + (i % 4 === 0 ? 6 : 0);
  }
  return out + band(y, 6, wood) + band(y + 6, 5, DARK, 'opacity=".16"');
}
const folders = (y: number, seed: number, cs: string[]) => many(40, (i) => { const c = cs[(i * 7 + seed) % cs.length]!; return (i * 5 + seed) % 11 < 2 ? '' : R(-96 + i * 15, y - 40, 13, 40, c, 1) + R(-93 + i * 15, y - 32, 7, 12, '#fff', 0, 'opacity=".8"') + C(-89.5 + i * 15, y - 9, 2.4, '#fff', 'opacity=".7"'); }) + band(y, 6, '#fff') + band(y + 6, 4, DARK, 'opacity=".14"');
const drawers = many(36, (i) => { const x = -100 + (i % 12) * 50; const y = 166 + Math.floor(i / 12) * 34; return R(x + 2, y, 46, 30, '#c79a6c', 2.5) + L(`M${x + 3} ${y + 28}h44`, '#94683f', 2.5) + R(x + 13, y + 6, 24, 8, '#f6efdf', 1.5) + C(x + 25, y + 21, 3, '#7a5330'); });
const house = (x: number, w: number, h: number, c: string, roof: string) => R(x, 236 - h, w, h + 70, c) + P(`M${x - 5} ${236 - h}l${w / 2 + 5}-26 ${w / 2 + 5} 26z`, roof) + many(Math.floor(w / 22) * Math.floor(h / 34), (i) => { const n = Math.floor(w / 22); return R(x + 7 + (i % n) * 21, 246 - h + Math.floor(i / n) * 32, 12, 18, '#fbf6e6', 1) + R(x + 12 + (i % n) * 21, 246 - h + Math.floor(i / n) * 32, 1.6, 18, c); });
const tree = (x: number, y: number, s = 1, c = '#4f9a72') => `<g transform="translate(${x} ${y}) scale(${s})">${R(-4, -30, 8, 60, '#8a6242')}${C(0, -52, 30, c)}${C(-20, -36, 20, c)}${C(20, -36, 20, c)}${C(8, -60, 14, '#fff', 'opacity=".13"')}</g>`;
const cloud = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".85">${'<circle r="13"/><circle cx="17" cy="-7" r="16"/><circle cx="36" cy="0" r="12"/><rect x="-6" y="0" width="46" height="13" rx="6"/>'}</g>`;
const cross = `<g transform="translate(30 21)">${P('M-4-11h8v7h7v8h-7v7h-8v-7h-7v-8h7z', '#46c08a')}</g>`;
const table = (c: string, edge: string) => band(258, 90, edge) + band(252, 12, c) + band(252, 3, '#fff', 'opacity=".4"');
const mugOn = (x: number, c: string, y = 254) => `<g transform="translate(${x} ${y})">${P('M-10-22h20v18q0 5-5 5H-5q-5 0-5-5z', c)}${L('M10-17q9 1 7 7-1 4-7 4', c, 3.4)}<ellipse cy="-22" rx="10" ry="2.6" fill="#5a3a26"/>${L('M-3-29q-3-4 0-8M4-29q-3-4 0-8', '#fff', 1.8, 'opacity=".6"')}</g>`;
const laptop = (x: number) => `<g transform="translate(${x} 254)">${P('M-26-32h50l4 30h-54z', '#3a474b')}${P('M-22-28h42l3 23h-46z', '#8fd0e6')}${P('M-32-2h68l4 5h-74z', '#aab7bb')}</g>`;

export const SETS = {
  pharmacy: {
    name: 'صيدلية ألمانية: رفوف أدوية وطاولة البيع', counter: true,
    back: wall('#eaf5ef') + sign('Apotheke', DARK, cross) + shelf(92, 7) + shelf(144, 29) + band(160, 140, '#a97c50') + drawers + light,
    front: counter('#e8d3b4', '#b8946b', '#17564a') + screen() + jar(38),
    props: `<g data-prop="paper"><path d="M-24-9l52-3 6 14-56 4z" fill="#0f3d34" opacity=".18"/><path d="M-24-12l50-3 7 14-54 4z" fill="#f6b8c1"/><path d="M-16-8l34-2M-14-3l26-1.6" stroke="#b45b6c" stroke-width="2" stroke-linecap="round"/><path data-ink d="M-12 1l8-3 4 3 7-4 5 3" stroke="#10211d" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="40" stroke-dashoffset="40"/></g>
      <g data-prop="bag"><path d="M-21-50h42l3 54h-48z" fill="#fff"/><path d="M9-50h12l3 54H14z" fill="#cfe2da"/><path d="M-21-50l5 5 5-5 5 5 5-5 5 5 5-5 6 5 6-5" fill="#fff" stroke="#cfe2da" stroke-width="1.5"/><path d="M-6-34h8v7h7v8h-7v7h-8v-7h-7v-8h7z" fill="#2fa572"/>${T(-1, -2, 'Apotheke', 8, DARK, 'middle')}</g>`,
  },
  reception: {
    name: 'استقبال عيادة: رفوف ملفات المرضى', counter: true,
    back: wall('#f6ece4') + sign('Praxis Dr. Weber', '#2f6f8e') + folders(104, 3, ['#8fc3d4', '#f0b9a4', '#f4e3b8', '#a9cdb8']) + folders(158, 8, ['#8fc3d4', '#f0b9a4', '#f4e3b8', '#a9cdb8']) + band(172, 130, '#e6d3c5') + frame(18, 180, 70, 54, scenery) + plant(338, 250, 1.1) + light,
    front: counter('#fffaf4', '#d9c3b0', '#8fc3d4') + screen(356, '#cfeaf2') + papers(44),
  },
  clinic: {
    name: 'غرفة الدكتور', counter: true,
    back: wall('#dcebf2') + band(210, 100, '#b9d3df') + R(22, 26, 74, 118, '#fff', 3) + P('M59 38a9 9 0 0 1 0 18a9 9 0 0 1 0-18zM42 62q17-7 34 0l5 34h-7l-3-20v58h-9v-30h-6v30h-9V76l-3 20h-7z', '#e39a86') + L('M59 62v34M50 72q9 5 18 0M50 80q9 5 18 0M50 88q9 5 18 0', '#fff', 2) + R(300, 30, 84, 74, '#fff', 3) + T(342, 56, 'E', 22, '#22322e', 'middle') + T(342, 74, 'F P', 13, '#22322e', 'middle') + T(342, 88, 'T O Z', 9, '#22322e', 'middle') + band(118, 0, '#fff') + R(290, 170, 160, 18, '#f7fbfc', 6) + R(296, 188, 148, 60, '#8fb7c6') + R(300, 156, 40, 18, '#fff', 8) + R(-100, 170, 110, 90, '#c9a37c', 3) + R(-92, 180, 94, 30, '#b98f66', 2) + plant(-40, 168, 0.8, '#fff') + light,
    front: counter('#e8d3b4', '#b8946b', '#8a6a4a') + screen(352, '#cfeaf2') + papers(56),
  },
  market: {
    name: 'سوبرماركت: الصندوق والرفوف', counter: true,
    back: wall('#fff3df') + sign('Kasse 3', '#c8402f') + shelf(96, 13, '#c9cfd2') + shelf(146, 41, '#c9cfd2') + shelf(196, 77, '#c9cfd2') + band(210, 100, '#e9dcc4') + light,
    front: band(254, 90, '#7d2a21') + band(246, 16, '#2b3436') + many(14, (i) => R(-100 + i * 44, 246, 2, 16, '#465257')) + band(262, 5, '#aab4b7') + `<g transform="translate(330 246)">${P('M-16-30q0-6 6-6h12q6 0 6 6v30h-24z', '#f7f7f2')}${R(-16, -22, 24, 11, '#2f8f74')}</g><g transform="translate(364 246)">${P('M-14-10q14-22 34 0-4 12-18 12-12 0-16-12z', '#ffd21f')}</g><g transform="translate(40 246)">${R(-24, -20, 30, 21, '#d8738a', 2)}${R(-19, -14, 20, 5, '#fff', 0, 'opacity=".8"')}${C(20, -9, 10, '#d9482f')}${L('M20-19q1-5 5-6', '#4f7a3a', 2.4)}</g>`,
  },
  aisle: {
    name: 'ممر بالسوبرماركت', counter: false,
    back: wall('#fff3df') + sign('Gang 2', '#c8402f') + shelf(98, 23, '#c9cfd2') + shelf(150, 51, '#c9cfd2') + shelf(202, 5, '#c9cfd2') + shelf(254, 33, '#c9cfd2') + band(268, 60, '#e3d3b8') + light, front: '',
  },
  tools: {
    name: 'محل أدوات', counter: true,
    back: wall('#e9d9bd') + sign('Werkzeug', '#d9622b') + many(12, (r) => many(31, (c) => C(-90 + c * 19, 66 + r * 15, 1.7, '#b79a6d'))) +
      `<g transform="translate(40 66)">${R(-5, 0, 10, 62, '#a8693a', 3)}${P('M-22-6h36q8 0 8 9-8-3-14 3h-30z', '#58666b')}</g><g transform="translate(92 66)">${R(-6, 0, 12, 30, '#d9322b', 4)}${R(-2, 30, 4, 34, '#7f8d92')}</g><g transform="translate(300 64)">${P('M-5 74V20q-14-8-6-24l6 10h10l6-10q8 16-6 24v54q-5 7-10 0z', '#7f8d92')}</g><g transform="translate(350 64)">${P('M-22 6h50l-6 12h-40z', '#a8693a')}${P('M-22 18h44l-52 60z', '#b9c4c8')}</g>` +
      `<g transform="translate(20 162)">${R(-40, 0, 52, 62, '#2f6f8e', 3)}${R(-34, 8, 40, 14, '#8fd0e6', 2)}${R(-34, 28, 40, 14, '#8fd0e6', 2)}</g><g transform="translate(334 160)">${many(5, (i) => R(i * 14, 0, 9, 70, ['#e07a5f', '#ffd21f', '#5b9bb5', '#7fb69a', '#fff'][i]!, 3))}</g>` + light,
    front: counter('#caa06b', '#94683f', '#59422b') + `<g transform="translate(350 252)">${R(-30, -24, 54, 26, '#d9322b', 3)}${R(-12, -32, 18, 9, '#22322e', 3)}${R(-30, -13, 54, 3, '#8f1d19')}</g>` + `<g transform="translate(46 252)">${many(6, (i) => C(-18 + i * 8, -4 - (i % 2) * 6, 4, '#aab7bb', 'stroke="#7f8d92" stroke-width="1.6"'))}</g>`,
  },
  clothes: {
    name: 'محل تياب', counter: true,
    back: wall('#f7e2dc') + sign('Mode &amp; Mehr', '#7b3b52') + L('M-100 84H150M250 84H500', '#7a6a66', 5) + many(12, (i) => { const x = -80 + i * 24 + (i > 7 ? 100 : 0) + (i > 7 ? 0 : 0); const c = ['#5b9bb5', '#f2c230', '#7fb69a', '#d8738a', '#2f4a6b', '#fff'][i % 6]!; return i > 7 ? '' : L(`M${x + 10} 84v8`, '#7a6a66', 2) + P(`M${x} 96l10-5 10 5 5 14-6 3v52h-19v-52l-6-3z`, c); }) + many(9, (i) => { const x = 262 + i * 24; const c = ['#e07a5f', '#4f8f7a', '#f4e3b8', '#7b3b52'][i % 4]!; return L(`M${x + 10} 84v8`, '#7a6a66', 2) + P(`M${x} 96l10-5 10 5 5 14-6 3v72h-19v-72l-6-3z`, c); }) + band(200, 100, '#e8c8bf') + R(-10, 178, 90, 60, '#fff', 3) + R(-4, 184, 78, 12, '#5b9bb5', 2) + R(-4, 198, 78, 12, '#f2c230', 2) + R(-4, 212, 78, 12, '#d8738a', 2) + light,
    front: counter('#fff', '#d9b3a8', '#7b3b52') + screen(354, '#f4d5e0') + `<g transform="translate(46 252)">${P('M-26-12q26-10 52 0l2 12h-56z', '#2f4a6b')}${P('M-8-15q8 7 16 0', '#22374f')}</g>`,
  },
  office: {
    name: 'دائرة رسمية: مكتب الموظفين', counter: true,
    back: wall('#eceade') + sign('Bürgeramt', '#3b5a78') + folders(108, 5, ['#3b5a78', '#8a9aa8', '#c9b98d', '#22322e']) + folders(162, 9, ['#3b5a78', '#8a9aa8', '#c9b98d', '#22322e']) + band(174, 130, '#d3cfbd') + clock(362, 210) + plant(34, 250, 1.15, '#fff') + light,
    front: counter('#d9c7a6', '#a88f65', '#6d6450') + screen(352, '#cfe0f2') + papers(48) + `<g transform="translate(92 253)">${R(-3, -16, 6, 11, '#22322e', 2)}${R(-9, -6, 18, 7, '#8f1d19', 2)}</g>`,
  },
  lobby: {
    name: 'مدخل الدائرة', counter: false,
    back: wall('#dfe3e0') + sign('Eingang', '#3b5a78') + R(-60, 70, 150, 240, '#8fb9c9') + R(-52, 78, 64, 230, '#cfe8ee') + R(18, 78, 64, 230, '#cfe8ee') + R(6, 180, 4, 40, '#58666b', 2) + R(20, 180, 4, 40, '#58666b', 2) + `<g transform="translate(330 88)">${R(-40, 0, 90, 62, '#22322e', 4)}${T(5, 26, 'Nr. 147', 17, '#ffd21f', 'middle')}${T(5, 48, 'Zimmer 12', 13, '#fff', 'middle')}</g>` + `<g transform="translate(340 190)">${R(-26, 0, 56, 130, '#d9322b', 5)}${R(-18, 12, 40, 24, '#fff', 2)}${T(2, 29, 'Nummer', 10, '#22322e', 'middle')}${R(-10, 46, 24, 5, '#7a1c17', 2)}${P('M-5 49h14v18l-3-3-4 3-4-3-3 3z', '#fff')}</g>` + light, front: '',
  },
  jobcenter: {
    name: 'مكتب بالـ Jobcenter', counter: true,
    back: wall('#f1e9dc') + band(214, 100, '#d9c8ab') + pane(-20, 34, 120, 110, '#bfe1ee', skyline(110, '#8fb0bd')) + R(286, 32, 92, 70, '#c79a6c', 2) + R(294, 40, 32, 24, '#fff', 0, 'transform="rotate(-4 310 52)"') + R(336, 44, 32, 40, '#ffeb9c', 0, 'transform="rotate(3 352 60)"') + R(298, 72, 28, 22, '#cfe0f2') + C(310, 41, 2.4, '#d9322b') + C(352, 45, 2.4, '#2f6f8e') + R(300, 140, 130, 120, '#b98f66', 3) + folders(0, 0, []) + many(7, (i) => R(306 + i * 16, 152, 14, 44, ['#3b5a78', '#d9622b', '#8a9aa8'][i % 3]!, 1) + R(309 + i * 16, 160, 8, 12, '#fff')) + plant(24, 252, 1.2) + light,
    front: counter('#e8d3b4', '#b8946b', '#8a6a4a') + screen(352, '#ffe2cc') + papers(50),
  },
  train: {
    name: 'جوا القطار', counter: false,
    back: wall('#e6ebe9') + band(-60, 88, '#cfd8d6') + band(24, 6, '#aab7b4') + many(4, (i) => { const x = -86 + i * 152; return R(x, 46, 130, 98, '#2f3f44', 16) + `<svg x="${x + 6}" y="52" width="118" height="86" viewBox="0 0 118 86">${R(0, 0, 118, 86, '#bfe1ee', 11)}${P('M0 56q30-22 60-6t58-8v44H0z', '#8fc3a4')}${P('M0 70q40-12 118-2v18H0z', '#5fa37d')}${P('M10 86L80 0h16L30 86z', '#fff', 'opacity=".2"')}</svg>`; }) + band(158, 6, '#b9c6c3') + many(4, (i) => `<g transform="translate(${-70 + i * 160} 176)">${P('M0 10q0-14 14-14h44q14 0 14 14v130H0z', '#1f5a8a')}${P('M8 12q0-8 8-8h40q8 0 8 8v14H8z', '#dfe7ea')}${L('M12 44h48M12 62h48M12 80h48', '#184a72', 3)}</g>`) + L('M-100 16H500', '#ffd21f', 6) + many(9, (i) => L(`M${-80 + i * 70} 16v14`, '#58666b', 3) + L(`M${-88 + i * 70} 40l8-10 8 10z`, '#58666b', 3)), front: '',
  },
  platform: {
    name: 'رصيف محطة القطار', counter: false,
    back: wall('#cfe5ee') + cloud(20, 96, 0.8) + cloud(300, 110, 0.7) + P('M-100-60h600v74L200 44-100 14z', '#3c4d52') + P('M-100 14L200 44 500 14v10L200 56-100 24z', '#26343a') + many(4, (i) => R(-70 + i * 160, 20, 10, 250, '#58666b')) + band(170, 88, '#d9322b') + band(180, 34, '#22322e') + many(12, (i) => R(-92 + i * 50, 184, 36, 26, '#cfe8ee', 4)) + band(226, 6, '#fff') + band(258, 60, '#a9b1ad') + band(258, 7, '#ffd21f') + `<g transform="translate(300 60)">${L('M-20-26v26M60-26v26', '#58666b', 3)}${R(-46, 0, 132, 52, '#1c4f8f', 3)}${T(-36, 21, 'Gleis 7', 16, '#fff')}${T(-36, 41, 'RE 1  Berlin', 13, '#ffd21f')}</g>` + `<g transform="translate(52 72)">${P('M0 0l26-9v30L0 12z', '#eef3f1')}${R(-9, 0, 10, 12, '#58666b', 2)}</g>`, front: '',
  },
  street: {
    name: 'شارع ألماني', counter: false,
    back: wall('#cdE7f2') + cloud(40, 44) + cloud(270, 30, 0.8) + house(-96, 92, 130, '#e9b48c', '#a8523a') + house(0, 78, 100, '#f4e3b8', '#7b4a3a') + house(270, 88, 118, '#c8d8b8', '#8a4a3a') + house(362, 110, 146, '#e8a598', '#6b3f3a') + tree(120, 214, 0.9) + tree(250, 218, 0.75, '#5da981') + band(236, 80, '#c3c9c2') + band(236, 5, '#e6eae4') + `<g transform="translate(330 150)">${R(-2, 0, 5, 110, '#58666b')}${R(-30, -14, 62, 24, '#fff', 3)}${T(1, 3, 'Zentrum', 13, '#22322e', 'middle')}</g>`, front: '',
  },
  bikepath: {
    name: 'طريق البسكليتات بالحديقة', counter: false,
    back: wall('#d5ecdf') + cloud(300, 36) + tree(-40, 190, 1.5) + tree(60, 186, 1.2, '#5da981') + tree(330, 184, 1.45) + tree(430, 190, 1.2, '#5da981') + band(186, 40, '#8cc79b') + band(222, 90, '#c25a47') + band(222, 5, '#fff') + `<g transform="translate(318 74)">${R(-3, 20, 6, 170, '#58666b')}${C(0, 0, 27, '#1c5fb0', 'stroke="#fff" stroke-width="3.4"')}${C(-9, 6, 7, 'none', 'stroke="#fff" stroke-width="2.6"')}${C(11, 6, 7, 'none', 'stroke="#fff" stroke-width="2.6"')}${L('M-9 6l5-10h11l4 10M-4-4l6 10 5-10M-7-7h5', '#fff', 2.4)}</g>`,
    front: `<g transform="translate(200 300)">${L('M-92-34q14-16 34-14 58 12 116 0 20-2 34 14', '#22322e', 8)}${R(-104, -40, 20, 11, '#22322e', 5)}${R(84, -40, 20, 11, '#22322e', 5)}${C(0, -38, 11, '#fff2b8', 'stroke="#22322e" stroke-width="4"')}</g>`,
  },
  warehouse: {
    name: 'مستودع', counter: false,
    back: wall('#dcd6c8') + band(-60, 84, '#8f9a98') + many(5, (i) => R(-70 + i * 130, 6, 70, 8, '#fff8d6', 3)) + many(3, (r) => many(9, (c) => { const x = -98 + c * 68; const y = 40 + r * 72; const k = (r * 5 + c * 3) % 4; return k === 0 ? '' : R(x + 4, y + 62 - (k === 1 ? 34 : 50), 56, k === 1 ? 34 : 50, '#c79a6c', 1) + R(x + 28, y + 62 - (k === 1 ? 34 : 50), 8, k === 1 ? 34 : 50, '#e6cfa4') + R(x + 40, y + 50, 14, 8, '#fff'); }) + band(102 + r * 72, 7, '#d9622b')) + many(5, (i) => R(-100 + i * 136, 30, 7, 280, '#2f5f9e')) + band(262, 60, '#b1aa99'), front: '',
  },
  breakroom: {
    name: 'مطبخ الشغل', counter: true,
    back: wall('#fbeec9') + R(-80, 26, 210, 74, '#fff', 3) + L('M-10 26v74M60 26v74', '#e0d2a6', 3) + C(-18, 64, 3, '#b8946b') + C(2, 64, 3, '#b8946b') + C(52, 64, 3, '#b8946b') + C(72, 64, 3, '#b8946b') + band(176, 130, '#e3c98d') + band(168, 9, '#b98f66') + `<g transform="translate(66 168)">${R(-30, -52, 58, 52, '#22322e', 5)}${R(-22, -44, 42, 14, '#5fc7a4', 2)}${R(-10, -26, 18, 7, '#58666b')}${P('M-8-14h14v10q0 4-4 4h-6q-4 0-4-4z', '#fff')}</g>` + pane(286, 34, 110, 92, '#bfe1ee', skyline(92, '#8fb0bd')) + plant(312, 168, 0.7) + `<g transform="translate(372 168)">${many(3, (i) => P(`M${i * 17 - 14}-16h13v12q0 4-4 4h-5q-4 0-4-4z`, ['#e07a5f', '#5b9bb5', '#fff'][i]!))}</g>` + light,
    front: table('#d6a868', '#a97c50') + mugOn(66, '#2f8f74', 262) + `<g transform="translate(336 262)"><ellipse rx="34" ry="7" fill="#fff"/>${P('M-22-3q0-14 12-14t12 14zM-2-3q0-13 12-13t12 13z', '#d9984a')}${L('M-16-10l5 4M6-9l5 4', '#a8693a', 2)}</g>`,
  },
  meeting: {
    name: 'غرفة اجتماعات', counter: true,
    back: wall('#dde6ea') + pane(-80, 22, 190, 150, '#c5dfea', skyline(150, '#8ea9b8') + P('M60 150V60h34v90zM110 150V84h26v66z', '#6f8f9f')) + R(272, 26, 180, 112, '#fff', 4, 'stroke="#58666b" stroke-width="5"') + R(290, 98, 16, 26, '#5b9bb5') + R(314, 82, 16, 42, '#2f8f74') + R(338, 64, 16, 60, '#ffd21f') + R(362, 48, 16, 76, '#d9622b') + L('M288 44h56', '#22322e', 4) + band(206, 100, '#b9c8cf') + plant(328, 246, 1.05, '#fff') + light,
    front: table('#5f4a3a', '#46352a') + laptop(338) + papers(58) + `<g transform="translate(104 256)">${P('M-7-24h14l-2 24h-10z', '#d7f0f5', 'opacity=".9"')}${P('M-6-13h12l-1 13h-10z', '#9fd6e4')}</g>`,
  },
  stairs: {
    name: 'درج البناية', counter: false,
    back: wall('#f0dcb4') + band(196, 110, '#c58f4f') + band(192, 6, '#8a6242') + R(-70, 44, 96, 250, '#7b4a3a', 3) + R(-60, 56, 76, 92, '#8f5a47', 2) + R(-60, 160, 76, 120, '#8f5a47', 2) + C(12, 168, 4, '#ffd21f') + C(-22, 90, 3, '#22322e') + R(-46, 104, 48, 13, '#ffd21f', 2) + T(-22, 114, 'Schmidt', 10, '#22322e', 'middle') + many(7, (i) => P(`M${260 + i * 34} ${288 - i * 30}h240v34h-240z`, i % 2 ? '#b8a98e' : '#cabb9f')) + L('M246 236L470 38', '#7b4a3a', 9) + many(7, (i) => L(`M${262 + i * 34} ${222 - i * 30}v${60}`, '#7b4a3a', 4)) + `<g transform="translate(74 74)">${R(0, 0, 96, 62, '#aab4b7', 3)}${many(6, (i) => R(6 + (i % 3) * 30, 6 + Math.floor(i / 3) * 27, 25, 22, '#dfe5e6', 2) + R(11 + (i % 3) * 30, 11 + Math.floor(i / 3) * 27, 15, 3, '#58666b'))}</g>`, front: '',
  },
  home: {
    name: 'غرفة قعدة ببيت', counter: false,
    back: wall('#e8d2c0') + frame(18, 36, 82, 66, abstract, '#7b4a3a') + frame(300, 34, 74, 88, scenery, '#7b4a3a') + band(214, 100, '#b98f66') + P('M-80 300v-96q0-22 22-22h118q22 0 22 22v96z', '#4f7f8f') + P('M-64 300v-70h130v70z', '#5f93a4') + `<g transform="translate(352 232)">${R(-3, -84, 6, 120, '#58666b')}${P('M-26-84l10-34h32l10 34z', '#ffe28a')}${C(0, -92, 46, '#ffe28a', 'opacity=".22"')}</g>` + plant(300, 262, 0.95), front: '',
  },
  coffee: {
    name: 'طاولة قهوة ببيت الجيران', counter: true,
    back: wall('#e8d2c0') + frame(18, 36, 82, 66, abstract, '#7b4a3a') + pane(290, 32, 104, 116, '#cdE7f2', tree(52, 104, 0.9)) + band(214, 100, '#b98f66') + P('M96 300V150q0-22 22-22h164q22 0 22 22v150z', '#4f7f8f') + plant(50, 256, 1.1, '#fff'),
    front: table('#e8d3b4', '#b8946b') + mugOn(72, '#d8738a', 262) + mugOn(306, '#2f6f8e', 262) + `<g transform="translate(356 262)"><ellipse rx="30" ry="6.5" fill="#fff"/>${P('M-18-4l30-14 8 14z', '#f4e3b8')}${P('M-18-4l30-14 1 4-29 13z', '#d8738a')}</g>`,
  },
  flat: {
    name: 'بيت فاضي للأجار', counter: false,
    back: wall('#f3efe6') + pane(-60, 40, 130, 130, '#bfe1ee', skyline(130, '#9fbcc8')) + pane(286, 40, 130, 130, '#bfe1ee', skyline(130, '#9fbcc8')) + band(214, 100, '#c79a6c') + many(9, (i) => L(`M${-90 + i * 70} 214l-40 90`, '#a97c50', 2)) + band(208, 7, '#fff') + many(6, (i) => R(290 + i * 20, 182, 14, 28, '#fff', 3) + R(292 + i * 20, 184, 3, 24, '#dfe5e6')) + L('M200-40v66', '#58666b', 3) + C(200, 34, 9, '#ffe28a'), front: '',
  },
  kita: {
    name: 'باب الروضة', counter: false,
    back: wall('#fdf0c4') + band(208, 100, '#8cc7b4') + many(8, (i) => P(`M${-100 + i * 76}-10l38 34 38-34z`, ['#e07a5f', '#5b9bb5', '#7fb69a', '#d8738a'][i % 4]!)) + L('M-100-10h600', '#7a6a66', 3) + R(-76, 62, 102, 240, '#5b9bb5', 4) + C(-25, 116, 26, '#cfeaf2', 'stroke="#fff" stroke-width="6"') + C(12, 188, 4.5, '#ffd21f') + many(5, (i) => `<g transform="translate(${286 + i * 36} 150)">${R(-14, -10, 30, 5, '#b98f66', 2)}${P('M-9-4h18l3 38h-24z', ['#e07a5f', '#ffd21f', '#7fb69a', '#d8738a', '#5b9bb5'][i]!)}${C(0, -20, 6, ['#ffd21f', '#e07a5f', '#5b9bb5', '#7fb69a', '#d8738a'][i]!)}</g>`) + `<g transform="translate(66 70)">${R(-12, -10, 54, 48, '#fff', 2, 'transform="rotate(-4)"')}${C(14, 10, 9, '#ffd21f')}${L('M14 19v12M4 30q10-6 20 0', '#e07a5f', 3)}</g><g transform="translate(296 58)">${R(-12, -10, 60, 46, '#fff', 2, 'transform="rotate(3)"')}${P('M4 26V8l14-12 14 12v18z', '#5b9bb5')}${P('M0 8L18-8 36 8z', '#e07a5f')}</g>`, front: '',
  },
  classroom: {
    name: 'صف', counter: true,
    back: wall('#f2ead8') + R(24, 20, 352, 124, '#b98f66', 4) + R(32, 28, 336, 108, '#23594a', 2) + T(52, 62, 'Willkommen!', 19, '#fff') + L('M52 74h84', '#ffd21f', 3) + T(254, 66, 'der', 17, '#8dbaff') + T(288, 66, 'die', 17, '#ff98a9') + T(320, 66, 'das', 17, '#84d79b') + L('M254 92h90M254 106h60', '#fff', 2.4, 'opacity=".6"') + R(36, 138, 60, 5, '#e6cfa4') + R(58, 135, 16, 4, '#fff') + band(206, 100, '#d6c49d') + R(-90, 40, 84, 100, '#cfe5ee', 3) + P('M-80 80q20-20 36-6t30 0v20q-30 20-66 4z', '#7fb69a') + light,
    front: table('#e0b97e', '#b8894f') + `<g transform="translate(334 262)">${R(-30, -9, 56, 9, '#2f6f8e', 1.5)}${R(-26, -18, 50, 9, '#e07a5f', 1.5)}${R(-28, -26, 48, 8, '#ffd21f', 1.5)}</g>` + papers(64),
  },
  door: {
    name: 'باب البناية', counter: false,
    back: wall('#c9745a') + many(13, (r) => many(16, (c) => R(-100 + c * 40 + (r % 2) * 20, -20 + r * 26, 37, 23, (r * 3 + c * 5) % 7 ? '#c06a51' : '#b35e47', 1))) + R(96, 18, 208, 300, '#f4ead6', 3) + R(108, 30, 184, 290, '#2f5f55', 2) + R(120, 42, 160, 130, '#a9d2d8', 2) + P('M130 172L220 42h30L166 172z', '#fff', 'opacity=".25"') + `<g transform="translate(330 96)">${R(0, 0, 54, 104, '#aab4b7', 4)}${many(5, (i) => R(6, 8 + i * 18, 28, 12, '#fff', 1) + C(43, 14 + i * 18, 4, '#58666b'))}</g>` + T(48, 86, '12', 26, '#fff', 'middle') + P('M20 300v-40h52v40z', '#7b4a3a') + plant(46, 262, 0.9, '#7b4a3a'), front: '',
  },
  cafe: {
    name: 'مقهى', counter: false,
    back: wall('#6d3440') + band(196, 110, '#4f2530') + band(190, 7, '#c79a6c') + R(270, 26, 118, 134, '#22322e', 4) + T(329, 52, 'Heute', 17, '#ffd21f', 'middle') + T(284, 78, 'Kaffee   2,80', 13, '#fff') + T(284, 98, 'Cappuccino 3,50', 13, '#fff') + T(284, 118, 'Kuchen   3,90', 13, '#fff') + L('M300 138q28 10 56 0', '#e07a5f', 3) + many(3, (r) => many(7, (i) => P(`M${-84 + i * 28} ${72 + r * 44}h18v-14q0-4-4-4h-10q-4 0-4 4z`, ['#f7f7f2', '#e07a5f', '#f4e3b8', '#7fb69a'][(i + r) % 4]!)) + R(-96, 72 + r * 44, 200, 6, '#c79a6c')) + many(3, (i) => L(`M${30 + i * 170}-60v64`, '#22120f', 3) + P(`M${12 + i * 170} 20q0-18 18-18t18 18z`, '#ffd21f') + C(30 + i * 170, 26, 30, '#ffe28a', 'opacity=".2"')), front: '',
  },
  bakery: {
    name: 'مخبز', counter: true,
    back: wall('#f8e7c6') + sign('Bäckerei', '#8a4b22') + many(3, (r) => many(11, (i) => { const x = -80 + i * 54; const y = 92 + r * 46; return (i + r) % 3 === 0 ? `<g transform="translate(${x} ${y})">${P('M-22 0q0-20 22-20t22 20z', '#c67a35')}${L('M-10-14l5 7M0-17l5 7M10-14l5 7', '#f4d9a4', 2.4)}</g>` : (i + r) % 3 === 1 ? `<g transform="translate(${x} ${y})">${C(-13, -8, 9, '#dba055')}${C(4, -8, 9, '#d08f42')}${C(19, -7, 8, '#dba055')}</g>` : `<g transform="translate(${x} ${y - 11})">${L('M-10 8q-10-16 0-16 8 2 8 14M10 8q10-16 0-16-8 2-8 14', '#a85f25', 5)}</g>`; }) + band(92 + r * 46, 7, '#b07b45') + band(99 + r * 46, 4, '#5a3216', 'opacity=".2"')) + band(200, 100, '#e3c48d') + light,
    front: band(254, 90, '#8a4b22') + band(246, 10, '#fff2d6') + band(256, 4, '#c79a6c') + `<g transform="translate(40 247)">${R(-34, -30, 66, 30, '#d7f0f5', 3, 'opacity=".55"')}${P('M-26 0q0-14 12-14t12 14zM0 0q0-13 11-13t12 13z', '#d08f42')}</g>` + screen(356, '#ffe2cc'),
  },
  post: {
    name: 'مكتب البريد', counter: true,
    back: wall('#fff4cc') + sign('Post', '#c89400') + many(3, (r) => many(9, (c) => { const x = -98 + c * 68; const y = 52 + r * 50; const k = (r * 4 + c * 7) % 5; return k === 0 ? '' : R(x + 6, y + 44 - (18 + k * 5), 50, 18 + k * 5, '#c79a6c', 1) + R(x + 28, y + 44 - (18 + k * 5), 6, 18 + k * 5, '#e6cfa4') + R(x + 12, y + 34, 13, 7, '#fff'); }) + band(96 + r * 50, 6, '#8a8f8a')) + band(204, 100, '#ead9a0') + light,
    front: counter('#fff', '#d0b04a', '#22322e') + screen(356, '#fff2b8') + `<g transform="translate(48 252)">${R(-32, -4, 62, 6, '#58666b', 2)}${R(-24, -28, 46, 24, '#c79a6c', 1)}${R(-4, -28, 7, 24, '#e6cfa4')}</g>`,
  },
  phoneshop: {
    name: 'محل موبايلات', counter: true,
    back: wall('#e4e0f2') + sign('Handy &amp; Vertrag', '#5a3f8f') + many(2, (r) => many(11, (i) => R(-80 + i * 54, 70 + r * 64, 26, 44, '#22322e', 4) + R(-77 + i * 54, 74 + r * 64, 20, 34, ['#8fd0e6', '#f0b9a4', '#a9cdb8', '#ffe28a'][(i + r) % 4]!, 1)) + band(116 + r * 64, 6, '#fff')) + band(196, 110, '#c9c2e2') + light,
    front: counter('#fff', '#b3a9d6', '#5a3f8f') + screen(354, '#d9cff5') + `<g transform="translate(52 252)">${R(-14, -8, 40, 8, '#22322e', 3)}${R(-10, -7, 32, 5, '#8fd0e6', 1)}</g>`,
  },
  party: {
    name: 'حفلة الشركة', counter: false,
    back: wall('#2b3358') + many(3, (r) => L(`M-100 ${8 + r * 22}Q50 ${52 + r * 22} 200 ${12 + r * 22}T500 ${16 + r * 20}`, '#4a5588', 2)) + many(24, (i) => C(-90 + i * 26, 28 + ((i * 17) % 40) + (i % 3) * 14, 4.6, ['#ffd21f', '#e07a5f', '#8fd0e6', '#a9cdb8'][i % 4]!) + C(-90 + i * 26, 28 + ((i * 17) % 40) + (i % 3) * 14, 11, '#fff', 'opacity=".07"')) + `<g fill="#1d2340">${'<path d="M-60 300v-74q0-22 18-26a17 17 0 1 1 20 0q18 4 18 26v74zM20 300v-60q0-20 17-24a16 16 0 1 1 18 0q17 4 17 24v60zM300 300v-66q0-22 18-26a17 17 0 1 1 20 0q18 4 18 26v66zM376 300v-78q0-22 18-26a17 17 0 1 1 20 0q18 4 18 26v78z"/>'}</g>`, front: '',
  },
} satisfies Record<string, SetArt>;
export type SetId = keyof typeof SETS;
