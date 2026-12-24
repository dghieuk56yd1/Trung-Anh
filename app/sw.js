// Giữ app chạy khi mất mạng. Có mạng thì lấy bản mới, mất mạng thì dùng bản đã lưu.
const CACHE = 'lo-trinh-1';
const FILES = ['./', 'plan.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const font = /(^|\.)(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !font) return;
  const save = r => {
    if (r.ok || r.type === 'opaque') { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  };
  const cached = () => caches.match(e.request, { ignoreSearch: !font });
  e.respondWith(font
    ? cached().then(r => r || fetch(e.request).then(save))
    : fetch(e.request).then(save).catch(() => cached().then(r => r || Response.error())));
});
