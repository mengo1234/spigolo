// Strisce di chi scia, frena e lancia senza il gioco intero. Serve il server acceso:   PORTA=5461 USCITE=cartella [VISTE=lato,tre] [SOLO=sci-lancio,tavola-curve] node prove/corpo-studio.mjs
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, DOVE = E.USCITE ?? 'prove/uscite/corpo-studio'; mkdirSync(DOVE, { recursive: true }); let male = 0
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 600, height: 700 }); p.on('pageerror', (e) => { male++; console.log('ERRORE', e.stack?.split('\n').slice(0, 4).join(' | ')) }); p.on('console', (m) => { if (/GL_INVALID|VALIDATE_STATUS|TypeError/.test(m.text())) console.log('AVVISO', m.text().slice(0, 300)) })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5461}/prove/corpo-studio.html`); await p.waitForFunction('window.pronto', { timeout: 150000, polling: 200 })
  const nomi = E.SOLO ? E.SOLO.split(',') : await p.evaluate('nomi'), O = { ...(E.VISTE ? { viste: E.VISTE.split(',') } : {}), ...(E.TEMPI ? { tempi: E.TEMPI.split(',').map(Number) } : {}), ...(E.LARGO ? { w: +E.LARGO, h: +(E.ALTO ?? E.LARGO) } : {}) }
  for (const n of nomi) { const t0 = Date.now(), q = await p.evaluate((n, o) => striscia(n, o), n, O); writeFileSync(`${DOVE}/${n}.jpg`, Buffer.from(q.foto.split(',')[1], 'base64')); console.log(n, ((Date.now() - t0) / 1000).toFixed(1) + ' s', q.esito ?? '-', q.caduta ?? 'in piedi') }
} finally { await b.close() } process.exit(male ? 1 : 0)
