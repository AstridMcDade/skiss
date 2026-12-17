// Skiss offline support. When you release a new version, change VERSION here
// and in skiss.js (const VERSION near the top) so phones pick up the update.
const VERSION = 'skiss-0.6.1';
const ASSETS = ['./', './index.html', './skiss.css', './skiss.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
  './icons/maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-64.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Try the network first so testers get updates; fall back to the saved copy when offline.
  e.respondWith(fetch(req).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(VERSION).then(k => k.put(req.mode === 'navigate' ? './index.html' : req, c)); }
    return r;
  }).catch(() => caches.match(req.mode === 'navigate' ? './index.html' : req).then(hit => hit || caches.match(req, { ignoreSearch: true }))));
});
