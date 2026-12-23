/* HM Deutsch: بيشتغل بلا إنترنت. الرقم والقائمة بينكتبوا تلقائيًا وقت البناء. */
const CACHE = 'hm-deutsch-__VERSION__';
/* المقاطع الصوتية أسماؤها بصمات وما بتتغيّر، فكاشها بيضل بين النسخ */
const AUDIO = 'hm-audio-2';
const FILES = ['__FILES__'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  /* منمسح كاشات التطبيق القديمة بس، مش كاشات مواقع تانية على نفس النطاق */
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => (k.startsWith('hm-deutsch-') && k !== CACHE) || (k.startsWith('hm-audio-') && k !== AUDIO)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.url.endsWith('.mp3')) { e.respondWith(clip(req)); return; }
  if (req.mode === 'navigate') {
    /* الصفحات: من الشبكة أول حتى تكون آخر نسخة، وإذا ما في شبكة من الكاش */
    e.respondWith(fetch(req).catch(async () => {
      const c = await caches.open(CACHE);
      return (await c.match(req, { ignoreSearch: true, ignoreVary: true })) ?? (await c.match('index.html')) ?? Response.error();
    }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async (c) => (await c.match(req, { ignoreVary: true })) ?? fetch(req)));
});

/** مقطع صوت: من الكاش أول. Safari بيطلب الصوت قطع (Range) ولازم نرد عليه بـ 206. */
async function clip(req) {
  const cache = await caches.open(AUDIO);
  let res = await cache.match(req.url, { ignoreVary: true });
  if (!res) {
    res = await fetch(req.url);
    if (res.status !== 200) return res;
    await cache.put(req.url, res.clone()).catch(() => { /* المساحة خلصت: بيشتغل من الشبكة */ });
  }
  const range = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') ?? '');
  if (!range) return res;
  const body = await res.arrayBuffer();
  const from = Number(range[1]);
  const to = range[2] ? Math.min(Number(range[2]), body.byteLength - 1) : body.byteLength - 1;
  if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${body.byteLength}` } });
  return new Response(body.slice(from, to + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Length': String(to - from + 1), 'Content-Range': `bytes ${from}-${to}/${body.byteLength}` } });
}
