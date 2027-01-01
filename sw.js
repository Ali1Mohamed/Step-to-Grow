const CACHE_NAME = 'step-to-grow-v50';
const ASSETS = ['./', './index.html', './styles.css', './security.js', './data.js', './auth.js', './cloud.js', './pro.js', './planner.js', './toolkit.js', './enhancements.js', './essentials.js', './skyrocket.js', './courses-data.js', './academy.js', './courses-catalog.json', './emoji-lib.js', './turbo.js', './nextgen.js', './finance-pro.js', './faith-plus.js', './apex.js', './studio.js', './scholar.js', './pillars610.js', './pillars1115.js', './pillars1620.js', './v2core.js', './productivity.js', './growth.js', './motion-kit.js', './app.js', './mobile-ux.js', './mobile-ux.css', './icon.svg', './manifest.json'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  const isDoc = e.request.mode === 'navigate' || e.request.url.endsWith('.html') || e.request.url.endsWith('courses-catalog.json');
  if (isDoc) {
    // Network-first for HTML & live catalog so users get updates immediately
    e.respondWith(
      fetch(e.request).then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        }
        return res;
      }).catch(() => caches.match(e.request))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then((cached) => {
      const net = fetch(e.request).then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => (list.length ? list[0].focus() : self.clients.openWindow('./'))));
});
