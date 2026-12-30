// Prova del sito pubblicato: node prove/online.mjs [indirizzo]
import puppeteer from 'puppeteer-core'
import { resolve } from 'node:path'
const url = process.argv[2] ?? 'https://mengo1234.github.io/spigolo/'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-video-capture=${resolve('prove/uscite/attore.y4m')}`] })
const p = await b.newPage(); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 2 }); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('response', (r) => r.status() >= 400 && console.log(r.status(), r.url()))
const male = [] // quello che non riesce si segna e si va avanti: la fotocamera ferma non deve nascondere il resto
const casa = () => p.waitForFunction("document.body.dataset.vivo", { timeout: 180000 }), t0 = () => { const t = Date.now(); return () => `${((Date.now() - t) / 1000).toFixed(1)} s` }, vede = async (n) => { try { await p.evaluate(() => document.getElementById('comincia').click()); await p.waitForFunction("gTitolo.textContent==='Girati di lato'", { timeout: 180000 }); console.log(n) } catch (e) { male.push(n); console.log('NON RIUSCITO:', n, '·', e.message, '·', await p.evaluate(() => gTitolo.textContent).catch(() => '?')) } }
const prima = t0(); await p.goto(url); await casa(); console.log('aperta', prima()); await vede('fotocamera e riconoscimento ok')
// il gioco intero pesa centinaia di MB: si guarda ogni 5 secondi quanto è salvato, e si smette solo se per 90 secondi non arriva più niente
const salva = t0(); let file = -1, fermo = Date.now()
for (;;) {
  const s = await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); let n = 0; for (const k of await caches.keys()) n += (await (await caches.open(k)).keys()).length; return { n, pronto: !!r?.active, stato: (r?.installing ?? r?.waiting ?? r?.active)?.state ?? 'nessuno' } })
  if (s.pronto) { console.log('salvata per l’uso senza rete', salva(), `${s.n} file`); break }
  if (s.n !== file) { file = s.n; fermo = Date.now() } else if (Date.now() - fermo > 90000) throw new Error(`salvataggio fermo a ${s.n} file (${s.stato})`)
  await new Promise((f) => setTimeout(f, 5000))
}
await p.setOfflineMode(true); for (const t of b.targets()) if (t.type() === 'service_worker') { const c = await t.createCDPSession(); await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 }) }
const dopo = t0(); await p.reload(); await casa(); console.log('riaperta senza rete', dopo()); await vede('senza rete: riaperta, riconoscimento ok'); await b.close(); process.exit(male.length ? 1 : 0)
