import type { Phrase } from './content/types';
import { piecesOf } from './content/pieces';
import { clipUrl, planPieces, speak, useVoice, type SpeakOutcome } from './core/speech';
import { Store } from './core/store';
import { defaultProfile, fillAr, fillDe, fillPhrase } from './core/text';

function backend(): Storage | null {
  try { return window.localStorage; } catch { return null; }
}
export const store = new Store(backend());

export const D = (t: string) => fillDe(t, store.state.profile);
export const A = (t: string) => fillAr(t, store.state.profile);
export const P = (p: Phrase) => fillPhrase(p, store.state.profile);

export type Pace = 'normal' | 'slow' | 'fast';
/** قطع الجملة إذا فيها معلومات عن الطالب وما إلها مقطع كامل */
const plan = (text: string) => (text.includes('{') && !clipUrl(D(text)) ? planPieces(piecesOf(text, store.state.profile), fillDe(text, defaultProfile)) : undefined);
/** كل مقاطع الجملة، لتنزيلها مسبقًا */
export const clipsOf = (text: string): string[] => {
  const whole = clipUrl(D(text));
  return whole ? [whole] : (plan(text) ?? []).flatMap((x) => x.url ?? []);
};
/** ينطق بسرعة الطالب المختارة */
export function say(text: string, pace: Pace = 'normal', voice = 0): Promise<SpeakOutcome> {
  const r = store.state.settings.rate;
  return speak(D(text), {
    pieces: plan(text), fallback: text.includes('{') ? fillDe(text, defaultProfile) : undefined,
    rate: pace === 'slow' ? 0.6 : pace === 'fast' ? Math.max(1.3, r + 0.35) : r, voice,
  });
}

/** الألوان وصوت المعلّم. بتنادى بأول التشغيل ومع كل تغيير أو استعادة. */
export function applySettings(): void {
  useVoice(store.state.settings.voice);
  const t = store.state.settings.theme;
  if (t === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = t;
}

/** كل صفحة بترجّع دالة تنظيف (توقيف صوت، مؤقتات) إذا بيلزم */
export type View = (host: HTMLElement, arg: string) => void | (() => void);
