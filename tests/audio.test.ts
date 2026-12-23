import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import ids from '../src/content/audio-ids.json';
import { filledSpoken } from '../src/content/spoken';
import { clipName, spokenText } from '../src/core/clips';

describe('مقاطع الصوت', () => {
  it('كل جملة بتنقال إلها مقطع، وما في مقطع زايد', () => {
    const need = new Map(filledSpoken().map((s) => [clipName(s.text), s.text]));
    const missing = [...need].filter(([id]) => !existsSync(`public/audio/${id}.mp3`)).map(([, t]) => t);
    expect(missing).toEqual([]);
    expect([...need.keys()].sort()).toEqual(ids);
    expect(readdirSync('public/audio').map((f) => f.replace('.mp3', '')).sort()).toEqual(ids);
  });
  it('النقطة وعلامات الاقتباس ما بتغيّر المقطع، وعلامة السؤال بتغيّره', () => {
    expect(clipName('Ich komme aus Homs.')).toBe(clipName(' Ich komme  aus Homs'));
    expect(clipName('Du kommst')).not.toBe(clipName('Du kommst?'));
    expect(spokenText('Ich hätte gern …')).toBe('Ich hätte gern');
  });
});
