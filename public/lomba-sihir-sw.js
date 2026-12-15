// The /lomba-sihir page was removed. Browsers that registered the old offline worker keep it while
// this URL 404s, and it would keep serving its cached page. This replacement clears that cache and
// unregisters itself, then reloads open tabs so they fetch from the network.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter((k) => k.startsWith('lomba-sihir-')).map((k) => caches.delete(k)))
    await self.registration.unregister()
    const tabs = await self.clients.matchAll({ type: 'window' })
    tabs.forEach((tab) => tab.navigate(tab.url))
  })())
})
