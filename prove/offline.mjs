// Apre dist/, stacca il server e la riapre: deve partire e riconoscere il corpo senza rete.
import { preview } from 'vite'
import puppeteer from 'puppeteer-core'
const srv = await preview({ preview: { port: 5413, host: '127.0.0.1', strictPort: true } })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--use-fake-device-for-media-stream', '--use-file-for-fake-video-capture=C:/Progetti/Spigolo/prove/uscite/attore.y4m', '--use-fake-ui-for-media-stream'] })
const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => /Content Security|posa/.test(m.text()) && console.log(m.text().slice(0, 250)))
p.on('requestfailed', (r) => console.log('fallita', r.url()))
await p.goto('http://127.0.0.1:5413/'); await p.waitForFunction("document.body.dataset.schermo==='casa'", { timeout: 12000 })
await p.evaluate(() => navigator.serviceWorker.ready); console.log('pronta per l’uso senza rete')
await new Promise((r) => { srv.httpServer.close(r); srv.httpServer.closeAllConnections() })
await p.reload(); await p.waitForFunction("document.body.dataset.schermo==='casa'", { timeout: 12000 }); console.log('riaperta a rete staccata')
await p.evaluate(() => document.getElementById('comincia').click()); await p.waitForFunction("gTitolo.textContent==='Girati di lato'", { timeout: 30000 }).then(() => console.log('fotocamera e riconoscimento attivi senza rete'), async () => console.log('NO', await p.evaluate(() => [document.body.dataset.schermo, gTitolo.textContent, iTitolo.textContent].join('|'))))
await b.close(); process.exit()
