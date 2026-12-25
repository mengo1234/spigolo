// Prova del sito pubblicato: node prove/online.mjs [indirizzo]
import puppeteer from 'puppeteer-core'
import { resolve } from 'node:path'
const url = process.argv[2] ?? 'https://mengo1234.github.io/spigolo/'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-video-capture=${resolve('prove/uscite/attore.y4m')}`] })
const p = await b.newPage(); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 2 }); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('response', (r) => r.status() >= 400 && console.log(r.status(), r.url()))
const casa = () => p.waitForFunction("document.body.dataset.schermo==='casa'", { timeout: 60000 }), t0 = () => { const t = Date.now(); return () => `${((Date.now() - t) / 1000).toFixed(1)} s` }, vede = async (n) => { await p.evaluate(() => document.getElementById('comincia').click()); await p.waitForFunction("gTitolo.textContent==='Girati di lato'", { timeout: 60000 }); console.log(n) }
const prima = t0(); await p.goto(url); await casa(); console.log('aperta', prima()); await vede('fotocamera e riconoscimento ok')
await p.evaluate(() => navigator.serviceWorker.ready); console.log('salvata per l’uso senza rete')
await p.setOfflineMode(true); for (const t of b.targets()) if (t.type() === 'service_worker') { const c = await t.createCDPSession(); await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 }) }
const dopo = t0(); await p.reload(); await casa(); console.log('riaperta senza rete', dopo()); await vede('senza rete: riaperta, riconoscimento ok'); await b.close()
