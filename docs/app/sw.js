// The mobile version (PWA) is paused. This worker replaces the old one on every installed copy:
// it deletes the old app's caches (named "yt-period-sorter-..."; other pages on the same site keep theirs),
// unregisters itself and reloads open pages, which then show the pause notice.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith("yt-period-sorter-")) await caches.delete(key);
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: "window" })) client.navigate(client.url);
  })());
});
