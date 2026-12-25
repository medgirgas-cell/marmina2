const CACHE_NAME = 'sunday-school-marmena-v1.4.0';
const FU_STATE_URL = './__fu_rem_state.json';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (!event.data || event.data.type !== 'FU_REMINDER_STATE') return;
  const payload = JSON.stringify(event.data.data || {});
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.put(FU_STATE_URL, new Response(payload, { headers: { 'Content-Type': 'application/json' } }))
    ).catch(() => {})
  );
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag !== 'fu-reminder-sync') return;
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.match(FU_STATE_URL))
      .then((res) => (res ? res.json() : null))
      .then((st) => {
        if (!st || !st.enabled || !(st.count > 0)) return;
        const now = new Date();
        const td = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
        if (now.getHours() < (st.hour ?? 18) || st.lastDay === td) return;
        return self.registration.showNotification(
          st.title || '🔔 تذكير بالافتقاد — خدمة مدارس الأحد',
          {
            body: st.body || ('عليك ' + st.count + ' اسم للافتقاد — اضغط لفتح قائمتك'),
            tag: 'fu-rem-' + (st.ws || 'x'),
            renotify: true,
            dir: 'rtl',
            lang: 'ar',
            icon: 'icon-192.png',
            badge: 'icon-192.png',
            data: { url: './?tab=fu' }
          }
        ).then(() =>
          caches.open(CACHE_NAME).then((cache) =>
            cache.put(
              FU_STATE_URL,
              new Response(JSON.stringify(Object.assign({}, st, { lastDay: td })), {
                headers: { 'Content-Type': 'application/json' }
              })
            )
          )
        );
      })
      .catch(() => {})
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './?tab=fu';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) {
          client.postMessage({ type: 'OPEN_TAB', tab: 'fu' });
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('__fu_rem_state.json')) return;

  // Network-first for HTML, manifest, and scripts so updates & title changes apply immediately
  const isDynamic =
    req.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.webmanifest') ||
    url.pathname.endsWith('.js');

  if (isDynamic) {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
