/* 老胡知识库 service worker —— 应用外壳离线可用，行情走网络（JSONP，不经过 SW 缓存） */
const V = 'v2';
const SHELL = [
  './',
  './index.html',
  './css/app.css',
  './js/api.js',
  './js/charts.js',
  './js/data-history.js',
  './js/data-economy.js',
  './js/data-culture.js',
  './js/app.js',
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()).catch(() => {}));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // 行情接口：完全交给网络

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(r => {
        const cp = r.clone();
        caches.open(V).then(c => c.put('./index.html', cp)).catch(() => {});
        return r;
      }).catch(() => caches.match('./index.html').then(r => r || Response.error()))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok && r.type === 'basic') {
        const cp = r.clone();
        caches.open(V).then(c => c.put(req, cp)).catch(() => {});
      }
      return r;
    }).catch(() => hit))
  );
});
