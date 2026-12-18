// Service worker: precache seluruh aplikasi agar berjalan offline penuh.
const VERSION = 'kb-v1.5.0';
const ASSETS = [
  './', './index.html', './manifest.webmanifest', './css/app.css',
  './js/app.js', './js/store.js', './js/cal.js', './js/ui.js', './js/engine.js', './js/rahinan.js', './js/dewasa.js',
  './js/holidays.js', './js/pura.js', './js/banten.js', './js/sun.js', './js/ics.js', './js/planner.js', './js/festival.js',
  './js/icons.js', './js/sky.js', './js/countdown.js', './js/card.js', './js/peek.js', './js/search.js', './js/views/wheel.js', './js/views/year.js', './js/patra.js', './js/welcome.js', './js/family.js', './js/views/petemon.js',
  './js/views/today.js', './js/views/calendar.js', './js/views/rahinan.js', './js/views/dewasa.js', './js/views/agenda.js',
  './js/views/settings.js', './js/views/day.js',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/icon-maskable-512.png', './icons/favicon-32.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./index.html').then((r) => r || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
    return res;
  })));
});
