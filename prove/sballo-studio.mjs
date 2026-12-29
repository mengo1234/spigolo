// Strisce di foto di contrattazione, scambio, fumata e facce, senza il gioco intero. Serve il server acceso:
//   PORTA=5461 USCITE=cartella node prove/sballo-studio.mjs [foglio …]      CHROME e ANGOLO per il Mac
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, DOVE = E.USCITE ?? 'prove/uscite/sballo-studio', voglio = process.argv.slice(2).filter((q) => q !== 'dopo' && q !== 'prima'); mkdirSync(DOVE, { recursive: true })
const FOGLI = {
  facce: ['larice', 'mirte'].map((id) => ['facce', { id, a: 0, viste: [['lui', 215, 0.62, 0.02, 30], ['lui', 190, 0.62, 0.02, 30], ['lui', 270, 0.62, 0.02, 30], ['lui', 215, 2.2, 0.05, 40, 0.5], ['lui', 215, 3.6, 0.2, 38, 0.75], ['lui', 215, 10, 1, 18, 0.75]] }]),
  scambio: [['scambio', { id: 'larice', a: 5.6, ogni: 0.2, w: 400, h: 500, colonne: 8, viste: [['insieme', 100, 2.5, 0.35, 42]] }], ['scambio', { id: 'mirte', lato: -1, a: 5.6, ogni: 0.2, w: 400, h: 500, colonne: 8, viste: [['insieme', -100, 2.5, 0.35, 42]] }]],
  mani: [['scambio', { id: 'larice', da: 1.2, a: 3.4, ogni: 0.1, w: 400, h: 400, colonne: 8, viste: [['mani', 110, 1.05, 0.7, 24]] }], ['scambio', { id: 'mirte', lato: -1, da: 1.2, a: 3.4, ogni: 0.1, w: 400, h: 400, colonne: 8, viste: [['mani', -110, 1.05, 0.7, 24]] }]],
  zaino: [['scambio', { id: 'larice', da: 2.9, a: 5.6, ogni: 0.12, w: 400, h: 500, colonne: 8, viste: [['testa', 120, 1.8, 0.1, 42, 0.3]] }]],
  accende: [['fuma', { a: 7.6, ogni: 0.2, w: 400, h: 500, colonne: 8, viste: [['testa', 50, 1.6, 0.05, 42, 0.25]] }]],
  bocca: [['fuma', { da: 3, a: 7.4, ogni: 0.14, w: 400, h: 400, colonne: 8, viste: [['bocca', 62, 0.48, 0.03, 36]] }], ['fuma', { da: 3, a: 7.4, ogni: 0.14, w: 400, h: 400, colonne: 8, viste: [['bocca', -45, 0.5, 0.03, 38]] }]],
  tiri: [['fuma', { da: 9, a: 21, ogni: 0.3, w: 400, h: 500, colonne: 8, viste: [['bocca', 45, 0.95, 0.02, 42, 0.1]] }]],
  parla: [['parla', { id: 'larice', a: 44, ogni: 1.4, w: 400, h: 500, colonne: 8, scelte: ['parla', 'si'], viste: [['lui', 262, 1.4, 0.02, 40, 0.25]] }], ['parla', { id: 'mirte', lato: -1, a: 44, ogni: 1.4, w: 400, h: 500, colonne: 8, scelte: ['parla', 'si'], viste: [['lui', 98, 1.4, 0.02, 40, 0.25]] }]],
}
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist'] }); let male = 0
try {
  const p = await b.newPage(); await p.setViewport({ width: 600, height: 800 }); p.on('pageerror', (e) => { male++; console.log('ERRORE', e.stack?.split('\n').slice(0, 4).join(' | ')) }); p.on('console', (m) => { if (/GL_INVALID|VALIDATE_STATUS|TypeError|\[sballo\]/.test(m.text())) console.log('AVVISO', m.text().slice(0, 300)) })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5461}/prove/sballo-studio.html`); await p.waitForFunction('window.pronto', { timeout: 150000, polling: 200 })
  for (const n of voglio.length ? voglio : Object.keys(FOGLI)) for (const [i, [nome, o]] of FOGLI[n].entries()) { const t0 = Date.now(), q = await p.evaluate((a, b) => window.striscia(a, b), nome, o); writeFileSync(`${DOVE}/${n}-${o.id ?? i}.jpg`, Buffer.from(q.foto.split(',')[1], 'base64')); console.log(n, o.id ?? i, ((Date.now() - t0) / 1000).toFixed(1) + ' s', 'monete', q.monete, 'canne', q.canne, 'gl', q.gl, 'cm', q.cm, q.righe.join(' | ')) }
} finally { await b.close() } process.exit(male ? 1 : 0)
