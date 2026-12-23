import { capitalize, trainText } from '../core/train';
import { defaultProfile, fillDe, type Profile } from '../core/text';
import { stations, wordsOf } from './index';
import { appointments } from './appointments';
import { aboutMe, alphabet, calls, homeCities, jobs, letterGroups, placement, sounds } from './extras';
import { REASONS, scenes } from './scenes';
import { berlin, slang } from './slang';
import type { Phrase, Station } from './types';

/** أسماء المدن الشائعة: جملها إلها صوت جاهز. غيرها بينقال بصوت الجهاز. */
const TOWNS = ['Berlin', 'Hamburg', 'München', 'Köln', 'Frankfurt', 'Stuttgart', 'Düsseldorf', 'Leipzig', 'Dortmund', 'Essen', 'Bremen', 'Dresden', 'Hannover', 'Nürnberg', 'Duisburg', 'Bochum', 'Wuppertal', 'Bonn', 'Münster', 'Mannheim'];
export const HERO = ['Ich spreche Deutsch', 'Jeden Tag spreche ich Deutsch', 'Jeden Tag spreche ich besser Deutsch'];
export const SOUND_TEST = ['Guten Tag, wie geht es Ihnen?', 'Guten Tag! Hören Sie mich?'];

/** voice 0: الشخص التاني. voice 1: كل شي تاني. */
export interface Spoken { text: string; voice: 0 | 1 }
type Add = (voice: 0 | 1, ...texts: (string | undefined)[]) => void;
const both = (p: Phrase) => [p[0], p[2]];

export function stationSpoken(s: Station, add: Add): void {
  add(1, ...s.phrases.flatMap(both));
  add(1, ...s.swap.slots.map(([x]) => s.swap.frame[0].replace('{}', x)));
  for (const t of s.dialog) {
    for (const turn of t.kind === 'surprise' ? t.branches.flat() : [t]) {
      if (turn.kind === 'npc') add(0, ...both(turn.line)); else add(1, ...turn.ok.flatMap(both));
    }
  }
  for (const t of s.train) add(1, trainText(t.de), ...(t.alt ?? []).map((a) => capitalize(trainText(a))));
  add(1, s.read?.de, s.street?.street, ...wordsOf(s.id).map((w) => w.de));
}

/** كل نص بينقال بالتطبيق، بقالبه الأصلي (مع {name} وغيرها) */
export function allSpoken(): Spoken[] {
  const map = new Map<string, 0 | 1>();
  const add: Add = (voice, ...texts) => { for (const t of texts) if (t && !map.has(t)) map.set(t, voice); };
  for (const s of scenes) add(0, ...both(s.line), ...s.rounds.flatMap((r) => both(r.line)));
  for (const a of appointments) add(0, ...a.hear.flatMap((h) => both(h.line)));
  for (const c of calls) add(0, ...c.turns.flatMap((t) => both(t.line)));
  add(0, ...placement.map((p) => p.say).filter((t) => !t.includes('…')));
  for (const s of stations) stationSpoken(s, add);
  for (const s of scenes) add(1, ...s.replies.flatMap(both), ...s.rounds.flatMap((r) => both(r.reply)), ...s.parts.map((p) => p[0]));
  for (const a of appointments) add(1, ...a.say.flatMap(both), ...a.hear.flatMap((h) => both(h.reply)));
  for (const c of calls) add(1, ...c.turns.flatMap((t) => both(t.reply)));
  for (const r of Object.values(REASONS)) add(1, ...r.rescue.flatMap(both));
  for (const s of sounds) add(1, ...s.pairs.flat(), ...s.words.flatMap(both));
  add(1, ...aboutMe.map((x) => x.de), ...alphabet.map((l) => l[2]), ...letterGroups.map((l) => l[2]));
  add(1, ...slang.map((s) => s.example), ...berlin.map((s) => s.example), ...HERO, ...SOUND_TEST);
  return [...map].map(([text, voice]) => ({ text, voice }));
}

/** النصوص معبّاة: بالمثال الافتراضي، ومع كل مهنة أو مدينة معروفة إذا القالب فيه خانة وحدة */
export function filledSpoken(): Spoken[] {
  const out = new Map<string, 0 | 1>();
  const put = (text: string, voice: 0 | 1, p: Profile) => { const t = fillDe(text, p); if (!out.has(t)) out.set(t, voice); };
  for (const { text, voice } of allSpoken()) {
    put(text, voice, defaultProfile);
    const slots = new Set(text.match(/\{\w+\}/g) ?? []);
    if (slots.size !== 1) continue;
    if (slots.has('{job}')) for (const j of jobs) for (const gender of ['m', 'f'] as const) put(text, voice, { ...defaultProfile, job: j[0], gender });
    if (slots.has('{city}')) for (const c of homeCities) put(text, voice, { ...defaultProfile, city: c[0] });
    if (slots.has('{town}')) for (const town of TOWNS) put(text, voice, { ...defaultProfile, town });
    if (slots.has('{months}')) for (let months = 2; months <= 36; months++) put(text, voice, { ...defaultProfile, months });
  }
  return [...out].map(([text, voice]) => ({ text, voice }));
}
