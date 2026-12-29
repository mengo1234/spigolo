// Materassi, box e seggiola guardati da soli, senza il gioco intero: node strumenti/turno-pc.mjs oggetti --minuti 5 -- node prove/oggetti-fini.mjs [materassi box seggiola aperta]
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, dir = `${E.USCITE ?? 'prove/uscite'}/oggetti-fini`, chiesti = process.argv.slice(2), t0 = Date.now(), errori = []; mkdirSync(dir, { recursive: true })
// [gradi, distanza, quota guardata, alzo, campo, x, z]
const COSE = {
  materassi: [() => window.vetrina('marche'), { '10m': [70, 9, 0.7, 1.2, 40, -9, 1], '2m': [75, 2.4, 0.6, 0.7, 48, -9, 0.9], 'cinghie-50cm': [80, 0.75, 0.8, 0.12, 50, -8.8, 1.0], 'telo-50cm': [60, 0.8, 0.45, 0.2, 50, -8.8, 2.2] }],
  box: [() => window.mostra('parco-neve', 'boxParco', 2, {}), { '10m': [150, 9, 0.2, 2.2, 40], '2m': [165, 2.4, 0.2, 1.3, 50], 'scritta-50cm': [180, 0.5, 0.25, 0.55, 50, 0, 0] }],
  seggiola: [() => window.vetrina('seggiola', 'Enzian', 8, 0), { '10m': [28, 9, 1.6, 0.6, 40], '2m': [15, 2.6, 1.15, 0.35, 50], 'pedana-50cm': [25, 0.7, 0.56, 0.28, 45, 0.25, 0.1] }],
  aperta: [() => window.vetrina('seggiola', 'Enzian', 8, 1), { '2m': [20, 2.8, 1.15, 0.9, 50], 'sedile-50cm': [15, 1.1, 1.05, 0.6, 50, 0.25, -0.1] }], // cupola e barra alzate: si vedono i sedili
}
const porta = +(E.PORTA_STUDIO ?? 5473), server = await createServer({ server: { port: porta, strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server.listen()
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 }); p.on('pageerror', (e) => errori.push(String(e.stack ?? e.message).slice(0, 700))); p.on('console', (m) => { if (/GL_INVALID|VALIDATE_STATUS|piena/i.test(m.text())) errori.push(m.text().slice(0, 400)) })
  await p.goto(`http://127.0.0.1:${porta}/prove/oggetti.html`); await p.waitForFunction('window.pronto', { timeout: 150000, polling: 200 })
  for (const [n, [monta, viste]] of Object.entries(COSE)) { if (chiesti.length && !chiesti.includes(n)) continue; console.log(n, JSON.stringify(await p.evaluate(monta))); for (const [q, v] of Object.entries(viste)) { await p.evaluate((v) => window.scatta(...v), v); writeFileSync(`${dir}/${n}-${q}.jpg`, Buffer.from(await p.evaluate((v) => window.scatta(...v), v), 'base64')) } }
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 700)) } finally { await b.close(); await server.close() }
console.log(errori.length ? 'ERRORI\n' + errori.join('\n') : `nessun errore, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(errori.length ? 1 : 0)
