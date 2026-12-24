/** شكل الصوت مع الوقت، ليتحرك التم معه. منفك المقطع مرة وحدة ومنحفظ النتيجة. */
export interface Envelope { /** قديش التم مفتوح، 0..1 */ open: Float32Array; /** حروف متل s و sch: 0 مدوّر، 1 مسنّن */ hiss: Float32Array; fps: number }
const FPS = 50;
const cache = new Map<string, Promise<Envelope | null>>();
const ready = new Map<string, Envelope>();

export function shape(samples: Float32Array, rate: number): Envelope {
  const size = Math.max(1, Math.round(rate / FPS));
  const count = Math.max(1, Math.floor(samples.length / size));
  const open = new Float32Array(count);
  const hiss = new Float32Array(count);
  let top = 1e-6;
  for (let f = 0; f < count; f++) {
    let sum = 0;
    let cross = 0;
    for (let i = f * size; i < (f + 1) * size; i++) {
      const v = samples[i]!;
      sum += v * v;
      if (i > 0 && v >= 0 !== samples[i - 1]! >= 0) cross++;
    }
    open[f] = Math.sqrt(sum / size);
    /* عبور الصفر بالثانية: الأصوات الصافرة فوق 5000 */
    hiss[f] = Math.min(1, Math.max(0, ((cross / size) * rate - 2600) / 4200));
    top = Math.max(top, open[f]!);
  }
  for (let f = 0; f < count; f++) {
    const v = Math.min(1, open[f]! / (top * 0.72));
    open[f] = v < 0.07 ? 0 : v ** 0.75 * (1 - 0.6 * hiss[f]!);
  }
  return { open, hiss, fps: FPS };
}

export function loadEnvelope(url: string): Promise<Envelope | null> {
  let p = cache.get(url);
  if (!p) {
    p = (async () => {
      try {
        const data = await (await fetch(url)).arrayBuffer();
        /* OfflineAudioContext بيفك الصوت بلا ما يلمس صوت الجهاز */
        const audio = await new OfflineAudioContext(1, 1, 24000).decodeAudioData(data);
        const e = shape(audio.getChannelData(0), audio.sampleRate);
        ready.set(url, e);
        return e;
      } catch { cache.delete(url); return null; }
    })();
    cache.set(url, p);
  }
  return p;
}
export const envelopeNow = (url: string): Envelope | undefined => ready.get(url);
