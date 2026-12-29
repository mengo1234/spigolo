// PORTA=5412 node prove/attrezzi.mjs cartella [vista ... | conta]  → foto degli attrezzi da 0,6, 2 e 6 m con la luce del gioco (server acceso). ID=laguna per un disegno dell'armadio, FINE=1|2 per i livelli leggeri, GRANDE=2 per foto doppie
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const [cartella = 'attrezzi', ...voglio] = process.argv.slice(2), dir = `prove/uscite/${cartella}`; mkdirSync(dir, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 400000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 640, height: 440 }); p.on('console', (m) => ['error', 'warn'].includes(m.type()) && !/404/.test(m.text()) && console.log(m.text().slice(0, 900))); p.on('pageerror', (e) => console.log('ERR', e.stack?.slice(0, 500)))
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/attrezzi.html`); await p.waitForFunction('window.pronto', { timeout: 200000, polling: 200 })
  if (process.env.FINE) await p.evaluate((l) => { tu.dettaglio(+l) }, process.env.FINE)
  for (const n of voglio.length ? voglio : await p.evaluate(() => window.nomi)) {
    if (n === 'conta') { console.log(JSON.stringify(await p.evaluate(() => ({ sci: conta('sci6'), tavola: conta('t6') })))); continue }
    for (const id of (process.env.ID ?? '').split(',')) { const u = await p.evaluate((k, id, z) => window.fai(k, 640 * z, 440 * z, { id }), n, id, +(process.env.GRANDE ?? 1)); writeFileSync(`${dir}/${id ? id + '_' : ''}${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')) }
  }
} finally { await b.close() }
