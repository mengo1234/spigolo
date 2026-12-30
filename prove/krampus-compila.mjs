// node prove/krampus-compila.mjs   I programmi dei quattordici Krampus e delle loro case si compilano davvero, con le luci del gioco, e si contano le immagini che leggono: la scheda di Fabio ne regge 16. Su Linux va senza scheda grafica.
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
const MASSIMO = 16, linux = process.platform === 'linux', angolo = process.env.ANGOLO ?? (linux ? 'swiftshader' : process.platform === 'darwin' ? 'metal' : 'd3d11'), chrome = process.env.CHROME ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync)
let no = 0, b = null; const dice = (si, t) => { if (!si) no++; console.log((si ? 'ok ' : 'NO ') + t) }
const vite = await createServer({ root: process.cwd(), logLevel: 'error', cacheDir: join(tmpdir(), 'vite-krampus-compila'), optimizeDeps: { entries: ['prove/krampus-compila.html'] }, server: { port: 5461 + process.pid % 400, strictPort: false, host: '127.0.0.1', watch: null, hmr: false } }); await vite.listen()
try {
  b = await puppeteer.launch({ executablePath: chrome, headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${angolo}`, '--ignore-gpu-blocklist', ...(angolo === 'swiftshader' ? ['--enable-unsafe-swiftshader', '--no-sandbox'] : [])] }); const p = await b.newPage()
  p.on('pageerror', (e) => dice(false, 'pagina: ' + String(e.stack ?? e).slice(0, 500))); p.on('console', (m) => { if (m.type() === 'error') console.log('   pagina:', m.text().slice(0, 250)) })
  await p.goto(`http://127.0.0.1:${vite.httpServer.address().port}/prove/krampus-compila.html`); await p.waitForFunction('window.pronto', { timeout: 300000 }); const q = await p.evaluate(() => window.tutto())
  for (const e of q.esiti) dice(e.lega && e.n <= MASSIMO, `${e.nome} · ${e.che}: ${e.lega ? `${e.n} immagini${e.n > MASSIMO - 2 ? ': ' + e.L : ''}` : 'non si collega: ' + e.errore}`)
  dice(q.tempi.length === 14, `nati ${q.tempi.length} su 14: ${q.tempi.map((t) => t.join(' ')).join(', ')} ms`); console.log('posti della scheda', q.posti)
} catch (e) { dice(false, String(e.stack ?? e).slice(0, 600)) } finally { await b?.close().catch(() => {}); await vite.close() }
console.log(no ? `${no} NO` : 'tutto bene'); process.exit(no ? 1 : 0)
