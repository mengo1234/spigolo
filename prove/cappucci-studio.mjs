// Il cappuccio con la luce del gioco, senza il gioco. Prima `node prove/cappucci-studio.mjs prepara [cartella dei sorgenti]`, poi col turno:
// node …/turno-pc.mjs gesti --minuti 5 -- node prove/cappucci-studio.mjs giu,su [dopo|prima] [chi…]   → prove/uscite/cappucci/<dopo|prima>-<scena>.jpg
import puppeteer from 'puppeteer-core'
import { execFileSync } from 'node:child_process'
import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'
import { createReadStream, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
const [che = 'giu', quale = 'dopo', ...chi] = process.argv.slice(2), dir = 'prove/uscite/cappucci', E = process.env, porta = E.PORTA ?? '5439', DIST = (q) => resolve('prove/uscite/studio-cappucci-' + q); mkdirSync(dir, { recursive: true })
if (che === 'prepara') { // «prima» = i sorgenti di main, messi in una cartella con git archive
  const comune = resolve(execFileSync('git', ['rev-parse', '--git-common-dir'], { encoding: 'utf8' }).trim()), vite = [resolve('node_modules/vite'), join(comune, '../node_modules/vite')].find(existsSync), { build } = await import(pathToFileURL(join(vite, 'dist/node/index.js')))
  const radice = quale === 'prima' ? resolve('prove/uscite/prima-src') : process.cwd(); await build({ configFile: false, root: radice, base: '/', publicDir: false, logLevel: 'warn', build: { outDir: DIST(quale), emptyOutDir: true, target: 'esnext', minify: false, rollupOptions: { input: [join(radice, 'prove/cappucci-studio.html')] } } }); console.log('pronto', quale); process.exit(0) }
const V = [['dietro', Math.PI], ['tre quarti', 2.3], ['lato', 1.57], ['davanti', .35]], CHI = chi.length ? chi : ['uomo', 'berretto', 'donna', 'piumino', 'bambino', 'casco']
const SCENE = {
  giu: [CHI.flatMap((c) => V.map(([n, a]) => [`${c}, giù, ${n}`, c, 0, a, 2.2])), 4], su: [CHI.flatMap((c) => V.map(([n, a]) => [`${c}, su, ${n}`, c, 1, a, 2.2])), 4],
  tira: [CHI.slice(0, 2).flatMap((c) => [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, .95, 1].map((s) => [`${c} ${s}`, c, s, 2.2, 2.6])), 6], vicino: [['uomo', 'piumino'].flatMap((c) => [[`${c} 50 cm giù`, c, 0, 2.6, .9], [`${c} 50 cm lato`, c, 0, 1.7, .9], [`${c} 50 cm su`, c, 1, .5, .9], [`${c} 50 cm nuca`, c, 1, 2.8, .9]]), 4],
  lontano: [[0, 1, 2].flatMap((l) => [[`dettaglio ${l} giù`, 'uomo', 0, 2.3, 2.2, l], [`dettaglio ${l} su`, 'uomo', 1, 2.3, 2.2, l]]), 6]
}
const tempi = (n, passo) => Array.from({ length: n }, (_, i) => i * passo), GESTI = { mani: ['uomo', false, 2.2, 2.5, tempi(24, .11), 6], maniFronte: ['berretto', false, .5, 2.5, tempi(24, .11), 6], giuMani: ['uomo', true, 2.2, 2.5, tempi(24, .1), 6] }
const TIPI = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg' }, srv = createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = [DIST(quale), resolve('public')].map((d) => join(d, u)).find((f) => existsSync(f) && !f.endsWith('\\')); if (!f) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': TIPI[f.split('.').pop()] ?? 'application/octet-stream' }); createReadStream(f).pipe(r) }); await new Promise((f) => srv.listen(+porta, '127.0.0.1', f))
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: +(E.ATTESA ?? 280000), args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }); let male = 0
try { const p = await b.newPage(); await p.setViewport({ width: 380, height: 380 }); p.on('pageerror', (e) => console.log('ERRORE', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 600)) })
  await p.goto(`http://127.0.0.1:${porta}/prove/cappucci-studio.html?chi=${[...new Set([...CHI, 'uomo', 'piumino'])]}`); await p.waitForFunction('window.pronto', { timeout: 120000 })
  if (che === 'costo') { for (const g of [-1, 0, 1, 2, -1, 0, 1, 2]) console.log(quale, g < 0 ? 'senza' : g === 2 ? 'giù, giacca simulata' : g ? 'su' : 'giù', 'ms mediana e lento', ...await p.evaluate((g) => T.costo(g), g)) } else for (const s of che.split(',')) { const t = Date.now(); writeFileSync(`${dir}/${quale}-${s}.jpg`, Buffer.from(await (s.startsWith('giacca') ? p.evaluate((c, v) => T.giacca(c, v), s.slice(7) || 'uomo', [.35, 2.7]) : GESTI[s] ? p.evaluate((g) => T.gesto(...g), GESTI[s]) : p.evaluate((r, c) => T.foglio(r, c), ...SCENE[s])), 'base64')); console.log(quale, s, ((Date.now() - t) / 1000).toFixed(0) + ' s') }
} catch (e) { male++; console.log('NO', e.message.slice(0, 300)) } finally { await b.close(); srv.close() } process.exit(male)
