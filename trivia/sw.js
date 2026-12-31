// Trivia Showdown service worker, so the game can be installed as an app.
// Everything is network first, so each update shows up right away. The last copy is used only when offline.
// Game data (/api/) and sign-in (/.netlify/) never go through here.
const CACHE = 'trivia-showdown-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('trivia-showdown-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || !(url.pathname.startsWith('/trivia/') || url.pathname === '/tournament/qrcode.js')) return;
  e.respondWith(
    fetch(req)
      .then((res) => { if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(url.pathname, copy))); } return res; })
      .catch(() => caches.match(url.pathname).then((r) => r || Response.error()))
  );
});
