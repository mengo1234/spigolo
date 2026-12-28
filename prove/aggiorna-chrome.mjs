// Dopo vite build, in Chrome: la copia salvata passa alla versione nuova da sola sulla copertina, e subito dopo una caduta anche se il nuovo non è ancora scaricato.
import puppeteer from 'puppeteer-core'
import { createServer } from 'node:http'
import { readFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', wasm: 'application/wasm', svg: 'image/svg+xml', webmanifest: 'application/manifest+json' }, sw = readFileSync('dist/sw.js', 'utf8'), html = readFileSync('dist/index.html', 'utf8'), css = html.match(/assets\/[^"]+\.css/)[0]
const imp = (b) => createHash('sha1').update(b).digest('hex').slice(0, 16), N = sw.match(/spigolo-[0-9a-f]{12}/)[0]; let v = 1, lento = false
const cssV = (k) => (k === 1 ? css : css.replace('.css', `v${k}.css`)), htmlV = (k) => html.replaceAll(css, cssV(k)), swV = (k) => (k === 1 ? sw : sw.replace(N, 'spigolo-' + String(k).repeat(12)).replaceAll(css, cssV(k)).replaceAll(imp(html), imp(htmlV(k))))
const srv = createServer((q, r) => { const f = decodeURIComponent(q.url.split('?')[0].slice(1)) || 'index.html', w = f.match(/v(\d)\.css$/); r.setHeader('content-type', T[f.split('.').pop()] ?? 'application/octet-stream'); r.setHeader('cache-control', 'no-cache')
  if (lento && q.headers['sec-fetch-dest'] === 'empty' && q.headers['cache-control'] === 'no-cache' && f !== 'sw.js') return // scaricamento del nuovo fermo a metà
  const b = f === 'sw.js' ? swV(v) : f === 'index.html' ? htmlV(v) : w ? readFileSync('dist/' + css) : existsSync('dist/' + f) ? readFileSync('dist/' + f) : null; if (!b) r.statusCode = 404; r.end(b ?? '') }).listen(5413, '127.0.0.1')
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 60000, args: ['--enable-gpu', '--use-angle=d3d11', '--mute-audio'] }), t0 = Date.now(), url = 'http://127.0.0.1:5413/'; let male = 0
const d = (bene, x) => { male += !bene; console.log(bene ? 'ok ' : 'NO ', x, ((Date.now() - t0) / 1000).toFixed(0) + ' s') }, foglio = (p) => p.evaluate(() => document.querySelector('link[rel=stylesheet]').href.split('/').pop()).catch(() => ''), fino = async (f, s) => { for (const q = Date.now(); Date.now() - q < s * 1000; await new Promise((r) => setTimeout(r, 400))) if (await f()) return true; return false }
const apri = async () => { const p = await b.newPage(); await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); return p }
let p = await apri(); d(await fino(() => p.evaluate(() => !!navigator.serviceWorker.controller).catch(() => false), 100), 'prima apertura: salvata sul dispositivo'); await p.close()
v = 2; p = await apri(); d((await foglio(p)) === cssV(1).slice(7), 'si apre la copia salvata'); d(await fino(async () => (await foglio(p)) === cssV(2).slice(7), 80), 'sulla copertina passa da sola alla nuova'); await p.evaluate(() => localStorage.setItem('spigolo-entrava', '1')); const q = await b.newPage(); await q.goto('about:blank')
await p.evaluate(() => { window.addEventListener('pagehide', (e) => e.stopImmediatePropagation(), true) }).catch(() => {}); await p.close(); v = 3; lento = true
await q.evaluateOnNewDocument(() => { if (!sessionStorage.fatto && location.port) { sessionStorage.fatto = 1; localStorage.setItem('spigolo-entrava', '1') } }); await q.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 })
d(await fino(async () => (await foglio(q)) === cssV(3).slice(7), 30), 'dopo una caduta apre subito la nuova, anche a scaricamento fermo'); d(!(await q.evaluate(() => localStorage.getItem('spigolo-entrava')).catch(() => 1)), 'il segno della caduta è tolto')
await b.close(); srv.closeAllConnections(); srv.close(); console.log(male ? 'da sistemare' : 'tutto giusto'); process.exit(male ? 1 : 0)
