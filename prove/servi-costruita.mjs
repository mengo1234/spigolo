// Serve una versione costruita da prove/costruita.config.js, e public da dov'è.   node prove/servi-costruita.mjs cartella porta
import { createServer } from 'node:http'
import { createReadStream, statSync } from 'node:fs'
import { extname, join, normalize, resolve } from 'node:path'
const [fuori, porta, pub = 'public'] = process.argv.slice(2), RADICI = [resolve(fuori), resolve(pub)], TIPI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.gltf': 'model/gltf+json', '.webmanifest': 'application/manifest+json' }
createServer((q, r) => {
  const via = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^[\\/]+/, '') || 'index.html'
  for (const R of RADICI) { const f = join(R, via); if (!f.startsWith(R)) continue; let s; try { s = statSync(f) } catch { continue } if (!s.isFile()) continue; r.writeHead(200, { 'content-type': TIPI[extname(f)] ?? 'application/octet-stream', 'content-length': s.size }); createReadStream(f).pipe(r); return }
  r.writeHead(404); r.end()
}).listen(+porta, '127.0.0.1')
