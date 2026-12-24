import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import ids from '../src/content/audio-ids.json';
import { filledSpoken } from '../src/content/spoken';
import { otherVoice, VOICES } from '../src/content/voices';
import { clipName, spokenText } from '../src/core/clips';

describe('مقاطع الصوت', () => {
  const ids_ = [...new Set(filledSpoken().map((s) => clipName(s.text)))].sort();
  it('القائمة مطابقة للمحتوى', () => { expect([...ids.main, ...ids.other].sort()).toEqual(ids_); });
  it.each(VOICES.map((v) => v.id))('كل جملة إلها مقطع بصوت %s، وما في مقطع زايد', (v) => {
    const need = [...ids.main, ...ids.pieces, ...(v === 'anna' || v === 'paul' ? ids.other : [])].sort();
    expect(readdirSync(`public/audio/${v}`).map((f) => f.replace('.mp3', '')).sort()).toEqual(need);
  });
  it('الشخص التاني دايمًا من الجنس التاني', () => {
    for (const v of VOICES) expect(VOICES.find((x) => x.id === otherVoice(v.id))!.female).toBe(!v.female);
  });
  it('النقطة وعلامات الاقتباس ما بتغيّر المقطع، وعلامة السؤال بتغيّره', () => {
    expect(clipName('Ich komme aus Homs.')).toBe(clipName(' Ich komme  aus Homs'));
    expect(clipName('Du kommst')).not.toBe(clipName('Du kommst?'));
    expect(spokenText('Ich hätte gern …')).toBe('Ich hätte gern');
  });
});
