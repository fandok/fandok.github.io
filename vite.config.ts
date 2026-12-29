import { defineConfig } from 'vite'
import { nitro } from 'nitro/vite'
import { solidStart } from '@solidjs/start/config'

const SITE = 'https://fandok.github.io'

// Every page of the app. Prerendered, and listed in /sitemap.xml.
const pages = [
  '/',
  '/counter',
  '/workout-plan',
  '/padel-level',
  '/padel-elo',
  '/padel-americano',
  '/sea-kickoff-rosters',
  '/benchmark',
  '/doom3-swift',
  '/marvel-ultimate-alliance',
  '/conan-watch-order',
  '/engineering-guide',
  '/marvel-hero-rush',
  '/marvel-hero-rush/lessons',
  '/marvel-hero-rush/rules',
  '/marvel-hero-rush/play-red',
  '/marvel-hero-rush/decks',
  '/marvel-hero-rush/meta',
]

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((path) => `  <url><loc>${SITE}${path}</loc></url>`).join('\n')}
</urlset>
`

// Every page is prerendered to static HTML (GitHub Pages has no server).
// The github-pages preset also renders /404.html and writes .nojekyll; output goes to .output/public.
export default defineConfig({
  plugins: [
    {
      // GitHub Pages serves /kyc from public/kyc.html; do the same in the dev server.
      name: 'kyc-dev-rewrite',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url === '/kyc' || req.url?.startsWith('/kyc?')) req.url = req.url.replace('/kyc', '/kyc.html')
          next()
        })
      },
    },
    {
      name: 'sitemap',
      applyToEnvironment: (environment) => environment.name === 'client',
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
      },
    },
    solidStart(),
    nitro({
      preset: 'github-pages',
      prerender: {
        // /counter -> counter.html, so GitHub Pages serves /counter without a trailing-slash redirect.
        autoSubfolderIndex: false,
        crawlLinks: true,
        failOnError: true,
        // /kyc is a standalone static page (public/kyc.html); don't let the crawler overwrite it.
        ignore: ['/kyc'],
        routes: [...pages, '/404.html'],
      },
    }),
  ],
})
