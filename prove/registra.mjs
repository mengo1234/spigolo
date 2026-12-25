// node prove/registra.mjs [nome ...]  (server acceso, PORTA): fa leggere l'attore al modello vero e salva i punti in prove/registrazioni.
// DILATA=1 registra con il filtro interno del modello acceso (com'era prima), in prove/uscite/prima.
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
import { COPIONI } from './copioni.mjs'
import { scriviNastro } from './nastri.mjs'
const D = +(process.env.DILATA ?? 1e5), dir = process.env.DOVE ?? (D === 1 ? 'prove/uscite/prima' : 'prove/registrazioni'); mkdirSync(dir, { recursive: true })
const voglio = process.argv.slice(2), b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message))
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/registra.html`); await p.waitForFunction('window.pronto && attore.corpo.atleta', { timeout: 90000 })
  for (const [nome, q] of Object.entries(COPIONI)) {
    if (voglio.length && !voglio.includes(nome)) continue
    const r = await p.evaluate((o) => registra(o), { ...q, condizioni: { grana: 0.12, ...q.condizioni }, dilata: D })
    const kb = scriviNastro(`${dir}/${nome.replaceAll(' ', '_').replace('±', '')}.gz`, r); console.log(nome.padEnd(18), `${r.righe.length} fotogrammi, visti ${r.righe.filter((f) => f.l).length}, ${r.ms.toFixed(0)} ms, ${kb} kB`)
  }
} finally { await b.close() }
