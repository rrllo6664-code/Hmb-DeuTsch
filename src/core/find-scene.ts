import { scenes } from '../content/scenes';
import type { Scene } from '../content/types';
import { fold } from './text';

const STOP = new Set(['كنت', 'شي', 'على', 'من', 'في', 'ما', 'عن', 'مع', 'بس', 'هون', 'انا', 'هو', 'هي', 'قلت', 'يعني', 'اني', 'انو', 'لما', 'و', 'ich', 'der', 'die', 'das', 'und', 'ist']);
/** يشيل السوابق الشائعة حتى «بالصيدلية» تلاقي «صيدلية» */
const stem = (w: string) => w.replace(/^(وال|بال|عال|لل|ال)/, '');
const words = (s: string) => fold(s).split(' ').map(stem).filter((w) => w.length > 2 && !STOP.has(w));

const index = scenes.map((scene) => ({
  scene,
  tags: new Set(words(scene.tags)),
  body: new Set(words(`${scene.title} ${scene.story} ${scene.line[0]} ${scene.rounds.map((r) => r.line[0]).join(' ')}`)),
}));

/** يرتّب المشاهد حسب قربها من وصف الطالب. بيرجّع بس اللي فيها تطابق فعلي. */
export function findScenes(story: string, place?: string): Scene[] {
  const q = [...new Set(words(story))];
  const near = (set: Set<string>, w: string) => set.has(w) || (w.length > 3 && [...set].some((x) => x.length > 3 && (x.startsWith(w) || w.startsWith(x))));
  return index
    .map(({ scene, tags, body }) => {
      let score = 0;
      for (const w of q) score += near(tags, w) ? 3 : near(body, w) ? 1 : 0;
      if (score && place && scene.place === place) score += 4;
      return { scene, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.scene);
}
