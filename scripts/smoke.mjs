// طالب آلي: بيمشي بكل المحطات والمشاهد والمواعيد والمكالمات بمتصفح حقيقي وبيتأكد إنها بتخلص بلا أخطاء.
// التشغيل: npm run build && npm run preview، وبعدها: node scripts/smoke.mjs http://localhost:4173/
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2] ?? 'http://localhost:4173/';
const shots = process.argv[3];
/** PROFILE=named: طالب كاتب اسمه ومعلوماته، وجمله لازم تطلع بصوت المعلّم كمان */
const named = process.env.PROFILE === 'named';
const ids = (f, re = /^\s*(?:\{\s*)?id: '([a-z-]+)'/gm) => [...readFileSync(`src/content/${f}.ts`, 'utf8').matchAll(re)].map((m) => m[1]);
const extras = readFileSync('src/content/extras.ts', 'utf8');
const between = (name) => { const s = extras.slice(extras.indexOf(`export const ${name}`)); return [...s.slice(0, s.indexOf('\n];')).matchAll(/id: '([a-z-]+)'/g)].map((m) => m[1]); };
const jobs = [
  ...['a1', 'a2', 'b1', 'b2'].flatMap((f) => ids(f).map((i) => 'station-' + i)),
  ...ids('scenes', /id: '([a-z-]+)'/g).map((i) => 'scene-' + i),
  ...ids('appointments', /id: '([a-z-]+)'/g).map((i) => 'appointment-' + i),
  ...between('calls').map((i) => 'call-' + i), ...between('sounds').map((i) => 'sound-' + i),
  'game-article', 'game-listen', 'game-spell', 'placement',
];
const mock = () => {
  localStorage.setItem('hm-deutsch-v4', localStorage.getItem('hm-deutsch-v4') ?? JSON.stringify({ version: 5, placed: true, ...(window.name === 'named' ? { profileSet: true, profile: { name: 'Hussam Alsabbagh', gender: 'm', city: 'Aleppo', town: 'Köln', job: 'Fahrer', months: 9 } } : {}) }));
  /* أي نص بيوصل لصوت الجهاز يعني ما إله مقطع جاهز */
  window.noClip = [];
  window.speechSynthesis.speak = (u) => { window.noClip.push(u.text); u.onstart?.(new Event('start')); setTimeout(() => u.onend?.(new Event('end')), 5); };
  HTMLMediaElement.prototype.play = function () { setTimeout(() => { this.onplaying?.(new Event('playing')); this.onended?.(new Event('ended')); }, 5); return Promise.resolve(); };
};
const b = await chromium.launch();
let failed = 0;
async function run(job) {
  const c = await b.newContext({ viewport: { width: 360, height: 740 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  const p = await c.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  if (named) await p.addInitScript(() => { window.name = 'named'; });
  await p.addInitScript(mock);
  await p.goto(base + '#' + job);
  const res = await p.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const seen = [];
    let over = 0;
    for (let i = 0; i < 600; i++) {
      await wait(14);
      const main = document.querySelector('main');
      over = Math.max(over, document.documentElement.scrollWidth - innerWidth);
      const text = main.innerText;
      if (/undefined|\[object|NaN|\{\w+\}/.test(text)) return { ok: false, why: 'نص مكسور: ' + text.match(/.{0,30}(undefined|\[object|NaN|\{\w+\}).{0,30}/)[0], seen, over };
      if (main.querySelector('.arrived')) return { ok: true, steps: i, seen, over };
      if (/مش موجود/.test(main.querySelector('h1')?.textContent ?? '')) return { ok: false, why: 'مش موجود', seen, over };
      const vis = [...main.querySelectorAll('button, a.btn')].filter((e) => e.offsetParent && !e.disabled);
      const by = (re) => vis.find((e) => re.test(e.textContent));
      const opt = vis.filter((e) => e.matches('.option')); const good = vis.find((e) => e.matches('.option[data-ok]')); const tile = vis.find((e) => e.matches('.yard .tile'));
      const area = main.querySelector('textarea'); if (area && !area.value) { area.value = 'Das ist ein Test. Ich schreibe hier einen langen Satz, weil ich Deutsch lerne und heute eine E-Mail brauche.'; area.dispatchEvent(new Event('input', { bubbles: true })); }
      const spell = main.querySelector('#spell'); if (spell && !spell.readOnly && !spell.value) spell.value = 'test';
      const el = by(/^فرجيني الحل/) ?? by(/حكيتها/) ?? by(/^قلتها/) ?? tile ?? good ?? opt[0] ?? main.querySelector('.art-btn:enabled') ?? main.querySelector('.round')
        ?? [...vis].reverse().find((e) => e.matches('.btn.primary')) ?? [...vis].reverse().find((e) => e.matches('.btn:not(.quiet):not(.small)'));
      if (!el) { if (i > 590) return { ok: false, why: 'ما في زر', seen, text, over }; continue; }
      seen.push(el.textContent.slice(0, 26));
      el.click();
    }
    return { ok: false, why: 'ما خلصت', seen: seen.slice(-8), text: document.querySelector('main').innerText.slice(0, 300), over };
  });
  const noClip = await p.evaluate(() => window.noClip);
  if (noClip.length) errors.push('بلا مقطع صوت: ' + [...new Set(noClip)].join(' / '));
  if (!res.ok || errors.length || res.over > 0) { failed++; console.log('✗', job, res.why ?? '', errors.join(' | '), res.over ? `عرض زايد ${res.over}px` : '', JSON.stringify((res.seen ?? []).slice(-6))); if (shots) await p.screenshot({ path: `${shots}/fail-${job}.png` }); }
  await c.close();
}
const queue = [...jobs];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await run(queue.shift()).catch((e) => { failed++; console.log('✗', e.message.slice(0, 200)); }); }));
await b.close();
console.log(`${jobs.length - failed} من ${jobs.length} خلصوا بلا مشاكل`);
process.exit(failed ? 1 : 0);
