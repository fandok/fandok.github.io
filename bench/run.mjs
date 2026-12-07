// usage: node run.mjs <baseUrl> <label> [runs]
// Cold page-load metrics (mobile, 4x CPU, slow-4G) + warm interaction latency (desktop, 4x CPU).
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
import fs from 'node:fs'
const [base, label, runsArg] = process.argv.slice(2)
const RUNS = Number(runsArg || 7)
const ROUTES = ['/', '/counter', '/workout-plan', '/kyc', '/lomba-sihir', '/padel-level', '/sea-kickoff-rosters', '/nope']
const median = (a) => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }

const initScript = () => {
  window.__lt = []; window.__lcp = 0; window.__cls = 0
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([e.startTime, e.duration]) }).observe({ type: 'longtask', buffered: true })
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime }).observe({ type: 'largest-contentful-paint', buffered: true })
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value }).observe({ type: 'layout-shift', buffered: true })
}

async function load(browser, route) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, serviceWorkers: 'block' })
  const page = await ctx.newPage()
  await page.addInitScript(initScript)
  const cdp = await ctx.newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 })
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await cdp.send('Performance.enable')
  let bytes = 0, jsBytes = 0, requests = 0
  const types = new Map()
  cdp.on('Network.responseReceived', (e) => types.set(e.requestId, e.type))
  cdp.on('Network.loadingFinished', (e) => { requests++; bytes += e.encodedDataLength; if (types.get(e.requestId) === 'Script') jsBytes += e.encodedDataLength })
  await page.goto(base + route, { waitUntil: 'load' })
  await page.waitForTimeout(2500)
  const m = await page.evaluate(() => {
    const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0
    const nav = performance.getEntriesByType('navigation')[0]
    const tbt = window.__lt.filter(([s]) => s >= fcp).reduce((t, [, d]) => t + Math.max(0, d - 50), 0)
    return { fcp, lcp: window.__lcp, cls: window.__cls, tbt, dcl: nav.domContentLoadedEventEnd, load: nav.loadEventEnd, domNodes: document.getElementsByTagName('*').length }
  })
  const pm = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]))
  await ctx.close()
  return { ...m, scriptMs: pm.ScriptDuration * 1000, heapMB: pm.JSHeapUsedSize / 1048576, kb: bytes / 1024, jsKb: jsBytes / 1024, requests }
}

// Interaction: time from a synchronous click/input to the next painted frame.
async function interactions(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' })
  const page = await ctx.newPage()
  const cdp = await ctx.newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  const measure = (fnSrc, n) => page.evaluate(async ([src, n]) => {
    const fn = new Function('i', src)
    const out = []
    for (let i = 0; i < n; i++) {
      const t0 = performance.now(); fn(i)
      await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)))
      out.push(performance.now() - t0)
      await new Promise((r) => setTimeout(r, 16))
    }
    return out
  }, [fnSrc, n])
  const res = {}
  const byText = (sel, txt) => `[...document.querySelectorAll('${sel}')].find(e => e.textContent.includes(${JSON.stringify(txt)}))`

  await page.goto(base + '/counter'); await page.waitForSelector('button')
  res.counterClick = await measure(`document.querySelector('main button').click()`, 30)

  await page.goto(base + '/sea-kickoff-rosters'); await page.waitForSelector('table tbody tr')
  res.rosterSearch = await measure(`const el=document.querySelector('input[type=search]'); const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(el, i%2 ? '' : 'ken'); el.dispatchEvent(new Event('input',{bubbles:true}))`, 20)
  res.rosterChip = await measure(`${byText('button', 'Not found')}.click()`, 20)
  res.rosterSort = await measure(`${byText('th button', 'Player')}.click()`, 21)

  await page.goto(base + '/padel-level'); await page.evaluate(() => localStorage.clear()); await page.reload()
  await page.getByRole('button', { name: /Start assessment/ }).click()
  await page.waitForSelector('input[type=checkbox]')
  res.padelCheckbox = await measure(`const c=[...document.querySelectorAll('label')].filter(l=>l.querySelector('input[type=checkbox]')); c[(i*3)%c.length].click()`, 30)
  res.padelStep = await measure(`[...document.querySelectorAll('button')].find(b => !b.disabled && (i%2 ? b.textContent.includes('Back') : b.textContent.trim().startsWith('Next:'))).click()`, 20)

  await page.goto(base + '/lomba-sihir'); await page.waitForSelector('ol li')
  res.lombaPlayed = await measure(`document.querySelectorAll('ol li button[aria-pressed]')[i%5].click()`, 30)
  res.lombaExpand = await measure(`document.querySelectorAll('ol li button[aria-expanded]')[i%7].click()`, 30)

  await page.goto(base + '/'); await page.waitForSelector('a[href="/workout-plan"]')
  res.navHomeToWorkout = await measure(`(i%2 ? document.querySelector('a[href="/"]') : document.querySelector('a[href="/workout-plan"]'))?.click()`, 20)
  await ctx.close()
  return Object.fromEntries(Object.entries(res).map(([k, v]) => [k, { median: median(v), p90: [...v].sort((a, b) => a - b)[Math.floor(v.length * 0.9)] }]))
}

const browser = await chromium.launch()
const loads = {}
for (const r of ROUTES) {
  const samples = []
  for (let i = 0; i < RUNS; i++) samples.push(await load(browser, r))
  loads[r] = Object.fromEntries(Object.keys(samples[0]).map((k) => [k, median(samples.map((s) => s[k]))]))
  console.error(label, r, JSON.stringify(loads[r]))
}
const inter = await interactions(browser)
console.error(label, JSON.stringify(inter))
await browser.close()
fs.writeFileSync(new URL(`./result-${label}.json`, import.meta.url), JSON.stringify({ label, loads, interactions: inter }, null, 2))
