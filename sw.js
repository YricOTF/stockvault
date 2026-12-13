/* 老胡知识库 service worker
   策略：同源静态资源「网络优先，失败回落缓存」——保证更新即时生效，同时离线仍可打开。
   行情接口（跨域 JSONP）完全交给网络，不经过缓存。 */
const V = 'v26';
const SHELL = [
  './',
  './index.html',
  './css/app.css?v=24',
  './js/api.js?v=24',
  './js/charts.js?v=24',
  './js/data-history.js?v=24',
  './js/data-economy.js?v=24',
  './js/data-culture.js?v=24',
  './js/data-extra.js?v=24',
  './js/data-people.js?v=24',
  './js/data-terms.js?v=24',
  './js/app.js?v=24',
  './js/cloud.js?v=24',
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(V)
      .then(c => Promise.all(SHELL.map(u =>
        fetch(u, { cache: 'reload' }).then(r => (r && r.ok ? c.put(u, r) : null)).catch(() => { })
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;   // 行情/防跨域接口走网络，不缓存

  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(r => {
        if (r && r.ok && r.type === 'basic') {
          const cp = r.clone();
          caches.open(V).then(c => c.put(req, cp)).catch(() => { });
        }
        return r;
      })
      .catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
  );
});
