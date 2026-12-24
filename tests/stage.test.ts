import { describe, expect, it } from 'vitest';
import { sceneCasts, stationCasts } from '../src/content/casts';
import { stations } from '../src/content';
import type { Turn } from '../src/content/types';
import { LOOKS } from '../src/stage/actor';
import { SETS } from '../src/stage/sets';
import { scenes } from '../src/content/scenes';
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
  const lines = (d: Turn[]) => d.flatMap((t) => (t.kind === 'surprise' ? t.branches.flat() : [t])).flatMap((t) => (t.kind === 'npc' ? [t.line[0], t.line[2] ?? t.line[0]] : []));
  it('كل مشهد وكل محطة إلها شخصية ومكان، وصوت الشخصية من جنسها', () => {
    expect(Object.keys(sceneCasts).sort()).toEqual(scenes.map((s) => s.id).sort());
    expect(Object.keys(stationCasts).sort()).toEqual(stations.map((s) => s.id).sort());
    for (const c of [...Object.values(sceneCasts), ...Object.values(stationCasts)]) {
      expect(SETS[c.set]).toBeTruthy();
      expect(LOOKS[c.look].lash > 2, c.look).toBe(c.voice === 'anna');
    }
  });
  it('كلام الشخصية إله مقطع بصوتها، وجواب الطالب بصوت غيره', () => {
    for (const s of scenes) {
      const npc = sceneCasts[s.id]!.voice;
      useCast({ npc, me: npc === 'anna' ? 'lena' : 'anna' });
      for (const l of [s.line, ...s.rounds.map((r) => r.line)]) expect(clipUrl(l[0]), l[0]).toContain(`/${npc}/`);
      for (const r of s.rounds) expect(clipUrl(r.reply[0]), r.reply[0]).not.toContain(`/${npc}/`);
    }
    const wrong: string[] = [];
    for (const s of stations) {
      const npc = stationCasts[s.id]!.voice;
      useCast({ npc, me: npc === 'anna' ? 'lena' : 'anna' });
      for (const l of lines(s.dialog)) if (!l.includes('{') && !clipUrl(l)?.includes(`/${npc}/`)) wrong.push(`${s.id}: ${l}`);
    }
    useCast(null);
    expect(wrong).toEqual([]);
  });
});
