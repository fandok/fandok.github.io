// @refresh reload
import { createHandler, StartServer } from '@solidjs/start/server'

// GitHub Pages serves 404.html for "/counter/" (only counter.html exists), and the router would then
// hydrate the NotFound markup as the Counter page. Drop the trailing slash before anything loads.
// The target always starts with exactly one slash, so it stays on this site ("//evil.com/" -> "/evil.com").
const TRAILING_SLASH_FIX = `(function(l){var p=l.pathname;if(p.length>1&&p.slice(-1)==='/')l.replace('/'+p.replace(/^\\/+|\\/+$/g,'')+l.search+l.hash)})(location)`

export default createHandler(() => (
  <StartServer
    document={({ assets, children, scripts }) => (
      <html lang="en">
        <head>
          <meta charset="utf-8" />
          {/* eslint-disable-next-line solid/no-innerhtml -- a constant written here, not user input */}
          <script innerHTML={TRAILING_SLASH_FIX} />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
          <meta name="description" content="Edogawa: small tools and guides for padel, esports, games, anime, training and engineering." />
          <meta property="og:title" content="Edogawa" />
          <meta property="og:description" content="Edogawa: small tools and guides for padel, esports, games, anime, training and engineering." />
          <meta property="og:type" content="website" />
          {assets}
        </head>
        <body>
          <div id="root">{children}</div>
          {scripts}
        </body>
      </html>
    )}
  />
))
