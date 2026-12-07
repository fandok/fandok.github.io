import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1] }
const browser = await chromium.launch()
// usage: node ready.mjs [label=baseUrl ...]  (default: React build on :4173, Solid build on :4174)
const targets = process.argv.slice(2).map((a) => a.split('='))
for (const [label, base] of targets.length ? targets : [['react', 'http://localhost:4173'], ['solid', 'http://localhost:4174']]) {
  const res = {}
  for (const [name, route, sel] of [['rosterFirstRow', '/sea-kickoff-rosters', 'main ul li, tbody tr'], ['padelStartButton', '/padel-level', 'button:has-text("Start assessment")'], ['lombaList', '/lomba-sihir', 'ol li']]) {
    const xs = []
    for (let i = 0; i < 7; i++) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' })
      const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page)
      await cdp.send('Network.enable')
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 })
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
      await page.addInitScript((sel) => {
        const t = () => { if (document.querySelector(sel)) { window.__ready = performance.now(); return } requestAnimationFrame(t) }
        requestAnimationFrame(t)
      }, sel.replace(/button:has-text\("Start assessment"\)/, 'button'))
      await page.goto(base + route, { waitUntil: 'load' }); await page.waitForTimeout(2000)
      xs.push(await page.evaluate(() => window.__ready)); await ctx.close()
    }
    res[name] = median(xs)
  }
  console.log(label, JSON.stringify(res))
}
await browser.close()
