/* HM Deutsch: بيشتغل بلا إنترنت. الرقم والقائمة بينكتبوا تلقائيًا وقت البناء. */
const CACHE = 'hm-deutsch-__VERSION__';
const FILES = ['__FILES__'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  /* منمسح كاشات التطبيق القديمة بس، مش كاشات مواقع تانية على نفس النطاق */
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('hm-deutsch-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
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
