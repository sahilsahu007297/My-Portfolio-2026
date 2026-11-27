// Retire registrations from earlier versions on the same origin.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith("sahil-portfolio-shell-"))
      .map((name) => caches.delete(name)));
    await self.registration.unregister();
  })());
});
