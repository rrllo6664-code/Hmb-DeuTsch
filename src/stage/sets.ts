/** ديكور كل مكان. back ورا الشخصية، front الطاولة قدامها. الرسم 400×300، والأطراف بتمتد لـ 100 زيادة كل جهة للشاشات العريضة. */
export interface SetArt { back: string; front: string; props: string; name: string }

const BOXES = ['#e07a5f', '#f2c230', '#5b9bb5', '#f7f7f2', '#7fb69a', '#c9d9e6', '#d8738a', '#f4e3b8', '#4f8f7a'];
function shelf(y: number, seed: number): string {
  let out = '';
  let x = -96;
  let i = seed;
  while (x < 490) {
    i = (i * 37 + 11) % 101;
    const w = 13 + (i % 15);
    const h = 17 + (i % 14);
    const c = BOXES[i % BOXES.length]!;
    if (i % 4 === 0) out += `<path d="M${x + 3} ${y}v-${h - 6}q0-4 4-5v-5h7v5q4 1 4 5v${h - 6}z" fill="${c}"/><rect x="${x + 3}" y="${y - h + 14}" width="15" height="6" fill="#fff" opacity=".75"/>`;
    else out += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="1.5" fill="${c}"/><rect x="${x + 2.5}" y="${y - h + 5}" width="${w - 5}" height="3.5" fill="#fff" opacity=".7"/><rect x="${x + w - 3}" y="${y - h}" width="3" height="${h}" fill="#0f3d34" opacity=".12"/>`;
    x += w + (i % 5 === 0 ? 12 : 3);
    if (i % 4 === 0) x += 6;
  }
  return out + `<rect x="-100" y="${y}" width="600" height="6" fill="#b98a5e"/><rect x="-100" y="${y + 6}" width="600" height="5" fill="#0f3d34" opacity=".16"/>`;
}
const drawers = (): string => {
  let out = '';
  for (let r = 0; r < 3; r++) for (let c = -2; c < 10; c++) out += `<rect x="${c * 50 + 2}" y="${166 + r * 34}" width="46" height="30" rx="2.5" fill="#c79a6c"/><path d="M${c * 50 + 2} ${194 + r * 34}h46" stroke="#94683f" stroke-width="2.5"/><rect x="${c * 50 + 13}" y="${172 + r * 34}" width="24" height="8" rx="1.5" fill="#f6efdf"/><circle cx="${c * 50 + 25}" cy="${187 + r * 34}" r="3" fill="#7a5330"/>`;
  return out;
};

export const SETS = {
  pharmacy: {
    name: 'صيدلية ألمانية: رفوف أدوية وطاولة البيع',
    back: `<rect x="-100" width="600" height="300" fill="#eaf5ef"/>
      <rect x="-100" y="-60" width="600" height="102" fill="#0f3d34"/><g transform="translate(30 21)"><path d="M-4-11h8v7h7v8h-7v7h-8v-7h-7v-8h7z" fill="#46c08a"/></g><text x="52" y="28" font-family="Barlow, Arial, sans-serif" font-weight="700" font-size="20" fill="#fff" direction="ltr">Apotheke</text>
      ${shelf(92, 7)}${shelf(144, 29)}<rect x="-100" y="160" width="600" height="140" fill="#a97c50"/>${drawers()}
      <path d="M0 42h150L30 300H0z" fill="#fff" opacity=".22"/><path d="M190 42h50L130 300H80z" fill="#fff" opacity=".13"/>
      <rect x="-100" y="42" width="600" height="10" fill="#0f3d34" opacity=".14"/>`,
    front: `<rect x="-100" y="254" width="600" height="80" fill="#17564a"/><path d="M-100 248h600v13h-600z" fill="#e8d3b4"/><path d="M-100 261h600v4h-600z" fill="#b8946b"/><path d="M-100 248h600v3h-600z" fill="#fff" opacity=".6"/>
      <g transform="translate(352 254)"><path d="M-28-46h50a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5h-50a5 5 0 0 1-5-5v-28a5 5 0 0 1 5-5z" fill="#22322e"/><path d="M-27-41h48v25h-48z" fill="#5fc7a4"/><path d="M-21-34h22M-21-27h32M-21-20h15" stroke="#0f3d34" stroke-width="3" stroke-linecap="round"/><path d="M-10-8h14l3 9h-20z" fill="#22322e"/></g>
      <g transform="translate(38 254)"><path d="M-15-26q15-6 30 0v26h-30z" fill="#9fd6e4" opacity=".85"/><ellipse cy="-27" rx="15" ry="4" fill="#d7f0f5"/><g fill="#e07a5f"><circle cx="-6" cy="-7" r="4.4"/><circle cx="5" cy="-6" r="4.4"/></g><g fill="#ffd21f"><circle cx="0" cy="-13" r="4.4"/><circle cx="9" cy="-15" r="4"/><circle cx="-9" cy="-16" r="4"/></g></g>`,
    props: `<g data-prop="paper"><path d="M-24-9l52-3 6 14-56 4z" fill="#0f3d34" opacity=".18"/><path d="M-24-12l50-3 7 14-54 4z" fill="#f6b8c1"/><path d="M-16-8l34-2M-14-3l26-1.6" stroke="#b45b6c" stroke-width="2" stroke-linecap="round"/><path data-ink d="M-12 1l8-3 4 3 7-4 5 3" stroke="#10211d" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="40" stroke-dashoffset="40"/></g>
      <g data-prop="bag"><path d="M-21-50h42l3 54h-48z" fill="#fff"/><path d="M9-50h12l3 54H14z" fill="#cfe2da"/><path d="M-21-50l5 5 5-5 5 5 5-5 5 5 5-5 6 5 6-5" fill="#fff" stroke="#cfe2da" stroke-width="1.5"/><path d="M-6-34h8v7h7v8h-7v7h-8v-7h-7v-8h7z" fill="#2fa572"/><text x="-1" y="-2" text-anchor="middle" font-family="Barlow, Arial, sans-serif" font-weight="700" font-size="8" fill="#0f3d34" direction="ltr">Apotheke</text></g>`,
  },
} satisfies Record<string, SetArt>;
export type SetId = keyof typeof SETS;
