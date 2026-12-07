// The mobile version (PWA) is paused. This worker replaces the old one on every installed copy:
// it deletes this site's Cache Storage, unregisters itself and reloads open pages, which then show
// the notice in index.html. Search results are no longer served from the old offline cache.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) await caches.delete(key);
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: "window" })) client.navigate(client.url);
  })());
});
