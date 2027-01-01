// تاج شمس بغداد — Service Worker (يخلي التطبيق يشتغل بدون إنترنت)
// عند أي تحديث للتطبيق غيّر رقم النسخة تحت حتى يتحدث عند المستخدمين
const VER = 'tsb-v62';
const SHELL = [
  './', './index.html','./app.js','./app.css', './manifest.webmanifest', './cloud.js',
  './icons/icon-192.png', './icons/icon-512.png',
  './icons/maskable-192.png', './icons/maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VER).then(c => Promise.allSettled(SHELL.map(u => c.add(u)))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== VER).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;           // طلبات الإرسال تمر مباشرة
  const url = new URL(req.url);

  // صفحة التطبيق: الشبكة أولاً، وإذا ماكو إنترنت من الكاش
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(r => {
        if (r.ok) { const copy = r.clone(); caches.open(VER).then(c => c.put('./index.html', copy)); } return r;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // ملفات الموقع نفسه + الخطوط: من الكاش وتتحدث بالخلفية
  const sameOrigin = url.origin === location.origin;
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (sameOrigin || fonts) {
    e.respondWith(
      caches.match(req).then(hit => {
        const net = fetch(req).then(r => {
          if (r && (r.ok || r.type === 'opaque')) { const copy = r.clone(); caches.open(VER).then(c => c.put(req, copy)); }
          return r;
        }).catch(() => hit || caches.match(req, { ignoreSearch: true }));
        return hit || net;
      })
    );
  }
});
