// node prove/film.mjs cartella [copione ...]  → strisce di fotogrammi dello sciatore in movimento (server acceso; PORTA, N fotogrammi, VISTE=gioco,lato, DA, A)
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const [cartella = 'film', ...voglio] = process.argv.slice(2), dir = `prove/uscite/${cartella}`, E = process.env
mkdirSync(dir, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 412, height: 915 })
  p.on('pageerror', (e) => console.log('ERR', e.stack?.split('\n').slice(0, 4).join(' | ')))
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/prove/film.html`); await p.waitForFunction('window.pronto', { timeout: 120000, polling: 200 })
  const opz = { ...(E.N && { n: +E.N }), ...(E.VISTE && { viste: E.VISTE.split(',') }), ...(E.DA && { da: +E.DA }), ...(E.A && { a: +E.A }), ...(E.W && { w: +E.W }), ...(E.H && { h: +E.H }) }
  for (const n of voglio.length ? voglio : await p.evaluate(() => Object.keys(COPIONI).filter((k) => !k.endsWith('-s')))) {
    const u = await p.evaluate((n, o) => window.film(n, o), n, opz); writeFileSync(`${dir}/${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); console.log(`${dir}/${n}.jpg`)
  }
} finally { await b.close() }
