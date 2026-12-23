import { homeCities, jobs } from '../content/extras';
import type { Phrase } from '../content/types';

export interface Profile { name: string; gender: 'm' | 'f'; city: string; town: string; job: string; months: number }
export const defaultProfile: Profile = { name: 'Sami', gender: 'm', city: 'Homs', town: 'Berlin', job: 'Koch', months: 6 };

/** يبدّل {name} و{city} وغيرها بمعلومات الطالب. job محفوظة بصيغة المذكر، والمؤنث بينحسب هون. */
export function fillDe(text: string, p: Profile): string {
  const job = jobs.find((j) => j[0] === p.job);
  return text
    .replaceAll('{name}', p.name).replaceAll('{city}', p.city).replaceAll('{town}', p.town)
    .replaceAll('{job}', job ? job[p.gender === 'f' ? 1 : 0] : p.job)
    .replaceAll('{months}', String(Math.max(2, p.months)));
}
export function fillAr(text: string, p: Profile): string {
  const job = jobs.find((j) => j[0] === p.job)?.[2] ?? p.job;
  const city = homeCities.find((c) => c[0] === p.city)?.[1] ?? p.city;
  return text
    .replaceAll('{name}', p.name).replaceAll('{city}', city).replaceAll('{town}', p.town)
    .replaceAll('{jobAr}', job).replaceAll('{job}', job)
    .replaceAll('{months}', String(Math.max(2, p.months)));
}
export const fillPhrase = (ph: Phrase, p: Profile): Phrase =>
  ph[2] ? [fillDe(ph[0], p), fillAr(ph[1], p), fillDe(ph[2], p)] : [fillDe(ph[0], p), fillAr(ph[1], p)];

/** توحيد النص للمقارنة والبحث: ä=ae، ß=ss، بلا تشكيل ولا علامات */
export function fold(s: string): string {
  return s.normalize('NFC').toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/[.,!?؟،؛:;"„“”'’‚‘…()«»\-–/]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

/** نسبة كلمات الهدف اللي انقالت بالترتيب (0..1). بتتحمّل كلمة زايدة أو ناقصة. */
export function similarity(target: string, said: string): number {
  const a = fold(target).split(' ').filter(Boolean);
  const b = fold(said).split(' ').filter(Boolean);
  if (!a.length || !b.length) return 0;
  let prev = new Array<number>(b.length + 1).fill(0);
  for (const x of a) {
    const row = [0];
    for (let j = 1; j <= b.length; j++) row.push(x === b[j - 1] ? prev[j - 1]! + 1 : Math.max(prev[j]!, row[j - 1]!));
    prev = row;
  }
  return (2 * prev[b.length]!) / (a.length + b.length);
}

export function shuffle<T>(arr: readonly T[], rnd: () => number = Math.random): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
export const pick = <T>(arr: readonly T[], rnd: () => number = Math.random): T => arr[Math.floor(rnd() * arr.length)]!;
