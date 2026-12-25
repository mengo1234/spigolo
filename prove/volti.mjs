// node prove/volti.mjs cartella [foglio ...]  → i volti di chi incontri, da vicino (server acceso; PORTA per cambiare porta)
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const [cartella = 'volti', ...voglio] = process.argv.slice(2), dir = `prove/uscite/${cartella}`; mkdirSync(dir, { recursive: true })
const CAST = ['toni', 'greta', 'volpe', 'sepp', 'cardamone', 'milo', 'fumagalli'], P = ['p0', 'p1', 'p2', 'p3', 'p4', 'p5']
const FOGLI = {
  cast: [4, 400, 440, CAST.map((c) => [c, 180])], lato: [4, 400, 440, CAST.map((c) => [c, 125])], passanti: [6, 330, 380, [...P.map((c) => [c, 180]), ...P.map((c) => [c, 130])]],
  mosse: [5, 330, 380, ['toni', 'greta', 'volpe'].flatMap((c) => [{ apri: 0.7 }, { stretta: 1, apri: 0.25 }, { sorriso: 1, sopracciglia: 0.5 }, { palpebre: 1 }, { rabbia: 1, broncio: 1, guardaX: 0.8 }].map((m) => [c, 180, m]))],
  busto: [4, 400, 520, CAST.map((c) => [c, 160, {}, {}, [2.6, 0.06, 30, -0.42]])],
}
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 800, height: 900 })
  p.on('console', (m) => ['error', 'warn'].includes(m.type()) && !/GPU stall/.test(m.text()) && console.log(m.text().slice(0, 900))); p.on('pageerror', (e) => console.log('ERR', e.message))
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5424}/prove/volti.html`); await p.waitForFunction('window.pronto', { timeout: 120000 })
  for (const n of voglio.length ? voglio : Object.keys(FOGLI)) { const [col, w, h, celle] = FOGLI[n], u = await p.evaluate((c, k, w, h) => window.foglio(c, k, w, h), celle, col, w, h); writeFileSync(`${dir}/${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); console.log(`${dir}/${n}.jpg`) }
} finally { await b.close() }
