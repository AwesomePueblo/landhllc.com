// The app moved from /kart/ to /tournament/. This replaces the old /kart/ service worker on
// devices that installed it: it clears the old cache and removes itself.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('kart-cup')).map((k) => caches.delete(k))))
      .then(() => self.registration.unregister())
  );
});
