// Offline cache for the /lomba-sihir page only (registered with scope "/lomba-sihir").
// Navigations: network first (short timeout), fall back to the cached page.
// Hashed build assets: cache first.
const CACHE = 'lomba-sihir-v2' // v2: assets moved to /_build/assets/ (SolidStart)
const PAGE = '/lomba-sihir'
const MATCH = { ignoreVary: true } // hosts may send "Vary: Origin"; hashed assets never change

// The page is prerendered (lomba-sihir.html). Only a 200 for this page is kept or shown: checking
// for the root div filters out captive-portal and host error pages.
async function siteHtml(res) {
  if (!(res.headers.get('content-type') || '').includes('text/html')) return null
  const html = await res.clone().text()
  return html.includes('id="root"') ? html : null
}

const isPage = (url) => {
  const path = new URL(url || PAGE, self.location.origin).pathname
  return path === PAGE || path === PAGE + '.html'
}

async function appHtml(res) {
  return res.ok && isPage(res.url) ? siteHtml(res) : null
}

async function cachePageAndAssets(html) {
  const cache = await caches.open(CACHE)
  const urls = [...html.matchAll(/(?:src|href)="(\/_build\/assets\/[^"]+|\/favicon\.svg)"/g)].map((m) => m[1])
  // Cache every asset first; only then swap the page, so the cached page never points at missing files.
  await Promise.all(urls.map(async (u) => {
    if (await cache.match(u, MATCH)) return
    const r = await fetch(u)
    if (!r.ok) throw new Error(`asset ${u} ${r.status}`)
    await cache.put(u, r)
  }))
  await cache.put(PAGE, new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } }))
  // Drop assets from older builds.
  const keep = new Set(urls.map((u) => new URL(u, self.location.origin).href))
  for (const req of await cache.keys()) {
    if (new URL(req.url).pathname.startsWith('/_build/assets/') && !keep.has(req.url)) await cache.delete(req)
  }
}

async function refresh(res) {
  const html = await appHtml(res)
  if (html) await cachePageAndAssets(html)
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    fetch(PAGE, { cache: 'no-store' })
      .then(refresh)
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('lomba-sihir-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))
}

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  if (req.mode === 'navigate') {
    // The scope is a prefix ("/lomba-sihir-sw.js" is in it): only this page is ours. "/lomba-sihir/"
    // too: offline it gets the cached page, whose trailing-slash script then moves to /lomba-sihir.
    if (!isPage(req.url) && url.pathname !== PAGE + '/') return
    const net = fetch(req)
    // Clone before the page consumes the body (this reaction is registered first, so it runs first).
    const copy = net.then((res) => res.clone())
    // Refresh the offline copy whenever the network answers, even if it was too slow to use.
    event.waitUntil(copy.then(refresh).catch(() => {}))
    event.respondWith((async () => {
      const cached = () => caches.match(PAGE, MATCH)
      try {
        // Bad signal at a venue: don't wait forever before showing the cached copy. The 4 s budget
        // covers the headers and reading the body for the check below.
        const deadline = Date.now() + 4000
        const res = await Promise.race([net, timeout(4000)])
        // Only our own page. A captive portal (often a redirect), host error page or a 404 mid-deploy
        // gets the cached copy; with nothing cached, the network answer as it is.
        if (res.ok && (await Promise.race([siteHtml(res), timeout(Math.max(500, deadline - Date.now()))]))) return res
        return (await cached()) || res
      } catch {
        return (await cached()) || net
      }
    })())
    return
  }

  if (url.pathname.startsWith('/_build/assets/') || url.pathname === '/favicon.svg') {
    event.respondWith((async () => {
      const cached = await caches.match(req, MATCH)
      if (cached) return cached
      const res = await fetch(req)
      if (res.ok) {
        const copy = res.clone()
        event.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy)))
      }
      return res
    })())
  }
})
