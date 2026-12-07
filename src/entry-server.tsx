// @refresh reload
import { createHandler, StartServer } from '@solidjs/start/server'

export default createHandler(() => (
  <StartServer
    document={({ assets, children, scripts }) => (
      <html lang="en">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
          <meta name="description" content="fandok's personal site" />
          <meta property="og:title" content="fandok.github.io" />
          <meta property="og:description" content="fandok's personal site" />
          <meta property="og:type" content="website" />
          <meta property="og:url" content="https://fandok.github.io/" />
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
