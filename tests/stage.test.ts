import { describe, expect, it } from 'vitest';
import ids from '../src/content/audio-ids.json';
import { scenes } from '../src/content/scenes';
import { clipName } from '../src/core/clips';
import { clipUrl, useCast } from '../src/core/speech';
import { shape } from '../src/stage/envelope';

describe('المشهد المرسوم', () => {
  it('التم مفتوح مع الصوت ومسكّر بالسكوت، والحروف الصافرة بتسكّره شوي', () => {
    const rate = 24000;
    const wave = (hz: number) => (_: unknown, i: number) => Math.sin((i / rate) * Math.PI * 2 * hz) * 0.5;
    const loud = shape(Float32Array.from({ length: rate }, wave(200)), rate);
    expect(Math.min(...loud.open)).toBeGreaterThan(0.8);
    const half = shape(Float32Array.from({ length: rate }, (_, i) => (i < rate / 2 ? wave(200)(0, i) : 0)), rate);
    expect(half.open.at(-1)).toBe(0);
    const s = shape(Float32Array.from({ length: rate }, wave(5000)), rate);
    expect(s.hiss[10]!).toBeGreaterThan(0.9);
    expect(s.open[10]!).toBeLessThan(0.5);
  });
  it('كل شخصية إلها مقاطع بصوتها، وصوت الطالب غيره', () => {
    for (const s of scenes.filter((x) => x.cast)) {
      const npc = s.cast!.voice;
      useCast({ npc, me: npc === 'anna' ? 'lena' : 'anna' });
      for (const l of [s.line, ...s.rounds.map((r) => r.line)]) { expect(ids.other).toContain(clipName(l[0])); expect(clipUrl(l[0])).toContain(`/${npc}/`); }
      for (const r of s.rounds) expect(clipUrl(r.reply[0])).not.toContain(`/${npc}/`);
      useCast(null);
    }
  });
});
