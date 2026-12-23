// يقارن كلمات المحطات مع قوائم Goethe عبر واجهة DWDS. القوائم محمية بحقوق النشر:
// منقراها وقت الفحص بس، وما منحفظ منها شي بالمشروع.
import { createServer } from 'vite';

const LEVELS = ['A1', 'A2', 'B1'];
const lists = {};
for (const l of LEVELS) {
  const res = await fetch(`https://www.dwds.de/api/lemma/goethe/${l}.csv`);
  if (!res.ok) throw new Error(`DWDS ${l}: HTTP ${res.status}`);
  lists[l] = new Set((await res.text()).split('\n').slice(1).map((r) => r.match(/^"([^"]*)"/)?.[1]).filter(Boolean));
}
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { stations, wordsOf } = await vite.ssrLoadModule('/src/content/index.ts');
const find = (de) => {
  const w = de.replace(/^(der|die|das|sich)\s+/, '').replace(/ für$/, '');
  return LEVELS.find((l) => lists[l].has(w) || lists[l].has(w.toLowerCase()) || lists[l].has(w[0].toUpperCase() + w.slice(1)));
};
for (const level of ['A1', 'A2', 'B1', 'B2']) {
  const words = stations.filter((s) => s.level === level).flatMap((s) => wordsOf(s.id));
  const by = { A1: [], A2: [], B1: [], '-': [] };
  words.forEach((w) => by[find(w.de) ?? '-'].push(w.de));
  console.log(`${level}: ${words.length} كلمة | ${Object.entries(by).map(([k, v]) => `${k}: ${v.length}`).join(' · ')}`);
  const above = level === 'A1' ? [...by.B1, ...by['-']] : level === 'A2' ? by['-'] : [];
  if (above.length) console.log('   مش بالقوائم أو أعلى:', above.join('، '));
}
await vite.close();
