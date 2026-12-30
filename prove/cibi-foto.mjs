// Le fotografie delle cose da mangiare, da sole e senza aprire il gioco: USCITE=cartella node prove/con-server.mjs prove/cibi-foto.mjs pacco,selvaggina
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, dove = E.USCITE ?? 'prove/uscite/cibi', ids = (process.argv[2] ?? 'pacco').split(','); mkdirSync(dove, { recursive: true }); let male = 0
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: [`--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'] })
try {
  const p = await b.newPage(); p.on('pageerror', (e) => { male++; console.log(e.message) }); await p.setRequestInterception(true); p.on('request', (r) => (r.url().endsWith('/vuota') ? r.respond({ contentType: 'text/html', body: '<canvas></canvas>' }) : r.continue())); await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/vuota`)
  for (const id of ids) { const q = await p.evaluate(async (id) => { const { r, f } = (window.__q ??= await (async () => { const T = await import('/prove/cibi-foto-pagina.js'); return { r: T.disegna(), f: T.fotografa } })()); return f(r, id).toDataURL('image/png').split(',')[1] }, id); writeFileSync(`${dove}/cosa-${id}.png`, Buffer.from(q, 'base64')); console.log('foto', id) }
} catch (e) { male++; console.log(e.message) } finally { await b.close() } process.exit(male ? 1 : 0)
