// node prove/gente.mjs cartella [foglio ... | visi | misure]  → fogli dell'altra gente e numeri (server acceso; PORTA per cambiare porta).
// corpi = la gente in pista da vicino, prima e dopo; CHI='{"chi":[[persona,azimut,distanza,mossa,quota,ferma]],"colonne":4}' sceglie chi e come
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const [cartella = 'gente', ...voglio] = process.argv.slice(2), dir = `prove/uscite/${cartella}`
mkdirSync(dir, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 400000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 900, height: 900 })
  p.on('console', (m) => ['error', 'warn'].includes(m.type()) && console.log(m.text().slice(0, 600))); p.on('pageerror', (e) => console.log('ERR', e.message))
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5433}/prove/gente.html`); await p.waitForFunction('window.pronto', { timeout: 300000, polling: 200 })
  if (process.env.CHI) await p.evaluate((q) => Object.assign(window, JSON.parse(q)), process.env.CHI)
  for (const n of voglio.length ? voglio : [...await p.evaluate(() => window.nomi), 'visi', 'misure']) {
    if (n === 'visi') { const v = await p.evaluate(() => window.visi()), bene = v.punti > 0 && !v.fuori; console.log(`${bene ? 'ok ' : 'NO '} visi: ${v.fuori} punti su ${v.punti} fuori dal volto`); if (!bene) process.exitCode = 1; continue }
    if (n === 'misure') { console.log(JSON.stringify(await p.evaluate(() => window.misure()))); continue }
    const u = await p.evaluate((k) => window.fai(k), n)
    writeFileSync(`${dir}/${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); console.log(`${dir}/${n}.jpg`); if (n === 'corpi') console.log(JSON.stringify(await p.evaluate(() => window.pesoCorpi())))
  }
} finally { await b.close() }
