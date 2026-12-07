// Static server that mimics GitHub Pages: exact file, dir/index.html, file.html, else 404.html (status 404). Gzip.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
const [root, port] = [path.resolve(process.argv[2]), Number(process.argv[3] || 4173)]
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' }
function resolve(p) {
  let f
  try { f = path.join(root, decodeURIComponent(p)) } catch { return [path.join(root, '404.html'), 404] } // bad %-encoding
  if (f !== root && !f.startsWith(root + path.sep)) return [path.join(root, '404.html'), 404] // no ../ out of root
  for (const c of [f, path.join(f, 'index.html'), f + '.html']) if (fs.existsSync(c) && fs.statSync(c).isFile()) return [c, 200]
  return [path.join(root, '404.html'), 404]
}
http.createServer((req, res) => {
  const [file, status] = resolve(req.url.split('?')[0]) // not new URL(): it throws on paths like "//"
  let body = fs.readFileSync(file)
  const type = types[path.extname(file)] || 'application/octet-stream'
  const h = { 'content-type': type, 'cache-control': 'max-age=600' }
  if (/text|javascript|svg|json/.test(type) && /gzip/.test(req.headers['accept-encoding'] || '')) { body = zlib.gzipSync(body, { level: 9 }); h['content-encoding'] = 'gzip' }
  res.writeHead(status, h); res.end(body)
}).listen(port, () => console.log('serving', root, 'on', port))
