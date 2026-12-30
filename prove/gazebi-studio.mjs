// I quattordici gazebi del bar guardati da soli (i primi cinque arredi, di scorta, solo se chiesti): node strumenti/turno-pc.mjs cibi --minuti 5 -- node prove/gazebi-studio.mjs [0 1 …]
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, dir = `${E.USCITE ?? 'prove/uscite'}/gazebi-studio`, chiesti = process.argv.slice(2).map(Number), t0 = Date.now(), errori = []; mkdirSync(dir, { recursive: true })
const VISTE = { lontano: [[2.6, 1.9, 6.2], [0, 1.45, 0], 38], ordini: [[0, 1.62, 1.55], [0, 1.42, -1], 62], banco: [[-0.75, 1.5, 0.95], [-0.35, 1.12, -0.05], 48], mensole: [[0.35, 1.62, -0.55], [0.35, 1.55, -1.4], 52], retro: [[-3.2, 1.9, -5.4], [0, 1.3, -1], 38] }
// OSTI=1: solo la gente. Funziona anche senza scheda grafica: bash strumenti/giro-nuvola.sh cibi linux:osti='OSTI=1 ANGOLO=swiftshader CHROME=$(which google-chrome) USCITE=prove/uscite/nuvola node prove/gazebi-studio.mjs 5 6'
const GENTE = { oste: [[0, 1.6, 0.75], [0, 1.4, -0.6], 44], mani: [[0, 1.75, 0.35], [0, 1.1, -0.4], 48], cliente: [[2.35, 1.55, 2.0], [0.75, 1.05, 0.7], 40] }
const porta = +(E.PORTA_STUDIO ?? 5477), server = await createServer({ server: { port: porta, strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server.listen()
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 }); p.on('pageerror', (e) => errori.push(String(e.stack ?? e.message).slice(0, 700))); p.on('console', (m) => { if (/GL_INVALID|VALIDATE_STATUS|ERROR:|\[chiosco\]/i.test(m.text())) errori.push(m.text().slice(0, 500)) })
  await p.goto(`http://127.0.0.1:${porta}/prove/gazebi-studio.html`); await p.waitForFunction('window.pronto', { timeout: 150000, polling: 200 }); const quanti = await p.evaluate(() => window.quanti)
  for (let n = 0; n < quanti; n++) { if (chiesti.length ? !chiesti.includes(n) : n < 5) continue; const m = await p.evaluate((n) => window.metti(n, 'Rifugio'), n), C = []
    if (E.OSTI) { const d = await p.evaluate((n) => window.oste(n), n); if (d === 'NON ARRIVATO') errori.push('oste non arrivato ' + n); for (const [v, q] of Object.entries(GENTE)) writeFileSync(`${dir}/${n}-${v}.jpg`, Buffer.from(await p.evaluate((q) => window.scatta(...q), q), 'base64')); console.log(n, m.stile, 'dettaglio', d, ((Date.now() - t0) / 1000).toFixed(0) + ' s'); continue }
    for (const [v, q] of Object.entries(VISTE)) { writeFileSync(`${dir}/${n}-${v}.jpg`, Buffer.from(await p.evaluate((q) => window.scatta(...q), q), 'base64')); if (v === 'lontano' || v === 'ordini') C.push(v, await p.evaluate(() => window.costo())) }
    if (E.PESI) console.log(n, m.stile, JSON.stringify(await p.evaluate(() => window.pesi()))); console.log(n, m.stile, 'triangoli', m.tri, 'costruito in ms', m.ms, 'costo ms', ...C) }
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 700)) } finally { await b.close(); await server.close() }
console.log(errori.length ? 'ERRORI\n' + errori.join('\n') : `nessun errore, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(errori.length ? 1 : 0)
