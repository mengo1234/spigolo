// Spalle, gomiti e polsi del giocatore da vicino, in pose ferme: PORTA=5410 node prove/braccia-vicino.mjs foglio.jpg [nomi,...] (OPZ='{"creta":1}' toglie i colori)
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
const [, , file = 'prove/uscite/braccia.jpg', quali] = process.argv, PORTA = process.env.PORTA ?? 5410
const POSE = {
  'mani in alto': { braccia: { sopraS: [-0.78, -0.4, 0.42], sopraD: [0.76, -0.46, 0.45], sottoS: [-0.24, 0.94, 0.2], sottoD: [0.2, 0.94, 0.26] }, alto: 1.5, mani: ['tesa', 'tesa'], pollice: [{ verso: [1, 0, 0.25], cade: 1 }, { verso: [-1, 0, 0.25], cade: 1 }] },
  'tese in su': { braccia: { sopraS: [-0.82, 0.5, 0.12], sopraD: [0.82, 0.5, 0.12], sottoS: [0.06, 0.99, 0.08], sottoD: [-0.06, 0.99, 0.08] }, alto: 1.62, mani: ['tesa', 'tesa'], pollice: [{ verso: [1, 0, 0], cade: 1 }, { verso: [-1, 0, 0], cade: 1 }] },
  manette: { manette: 1, braccia: { sopraS: [-0.26, -0.84, -0.48], sopraD: [0.26, -0.84, -0.48], sottoS: [0.74, -0.6, -0.31], sottoD: [-0.74, -0.6, -0.31] }, busto: 22, alto: 1.25, mani: ['sciolta', 'sciolta'], pollice: [{ verso: [0, 1, 0.25], cade: 1 }, { verso: [0, 1, 0.25], cade: 1 }] },
  gomiti: { braccia: { sopraS: [-0.7, -0.6, 0.35], sopraD: [0.7, -0.6, 0.35], sottoS: [0.35, 0.75, 0.55], sottoD: [-0.35, 0.75, 0.55] }, busto: 8 },
  'di lato': { braccia: { sopraS: [-1, 0, 0], sopraD: [1, 0, 0], sottoS: [-1, 0.05, 0.05], sottoD: [1, 0.05, 0.05] } },
  avanti: { braccia: { sopraS: [-0.15, 0, 1], sopraD: [0.15, 0, 1], sottoS: [0, 0.1, 1], sottoD: [0, 0.1, 1] } },
  sci: { braccia: { sopraS: [-0.52, -0.74, 0.42], sottoS: [-0.12, -0.2, 0.97], sopraD: [0.52, -0.74, 0.42], sottoD: [0.12, -0.2, 0.97] }, busto: 28, piega: 45, alto: 1.2 },
}
if (process.env.ALTO) for (const q of Object.values(POSE)) q.alto = +process.env.ALTO
if (process.env.MANI) for (const q of Object.values(POSE)) q.mira = +process.env.MANI
const solo = quali?.split(','), pose = Object.fromEntries(Object.entries(POSE).filter(([k]) => !solo || solo.includes(k)))
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--no-sandbox'] })
const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log(m.text().slice(0, 900))); await p.goto(`http://127.0.0.1:${PORTA}/prove/film.html`); await p.waitForFunction('window.pronto', { timeout: 60000 })
const u = await p.evaluate((q, o) => braccia(q, o), pose, JSON.parse(process.env.OPZ ?? '{}')); writeFileSync(file, Buffer.from(u.split(',')[1], 'base64')); console.log(file, 'punti e triangoli della tuta', ...await p.evaluate(() => pesoTuta())); await b.close()
