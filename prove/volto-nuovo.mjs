// Teste nuove alla luce del gioco (prove/volto-nuovo.html). node prove/volto-nuovo.mjs <cartella> '<json: [[nome, chi, opzioni], ...]>'   Sul PC sempre col turno.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
const E = process.env, dove = process.argv[2], porta = +(E.PORTA ?? 5437), CHI = [['ragazza', 'cameriera', 9], ['uomo', 'sciatore', 3]]; mkdirSync(dove, { recursive: true }); let male = 0
const server = await createServer({ root: process.cwd(), logLevel: 'error', server: { port: porta, strictPort: true, host: '127.0.0.1', watch: null, hmr: false } }); await server.listen(); let b
try {
  b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 200000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] }); const p = await b.newPage(); await p.setViewport({ width: 640, height: 360 })
  p.on('pageerror', (e) => { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 500)) }); p.on('console', (m) => { const t = m.text(); if (t.startsWith('foto')) console.log(t); if (/Shader Error|ERROR:/.test(t)) { male = 1; console.log('ERR', t.match(/ERROR:.*/g)?.slice(0, 6).join('\n') ?? t.slice(0, 400)) } })
  await p.goto(`http://127.0.0.1:${porta}/prove/volto-nuovo.html`); await p.waitForFunction('window.pronto', { timeout: 120000 }); console.log('pagina pronta')
  const FACCE = [['ferma', {}], ['sorriso', { sorriso: 1 }], ['riso', { riso: 1 }], ['stupore', { stupore: 1, apri: .15 }], ['ira', { ira: 1 }], ['triste', { triste: 1 }], ['occhi chiusi', { chiudi: 1 }], ['A', { apri: .8 }], ['O', { tonda: .8, apri: .25 }], ['U', { stretta: 1 }], ['E', { denti: .5, apri: .25, riso: .2 }], ['M', { sigilla: 1 }]]
  if (process.argv[3] === 'facce') for (const [k, a, b] of [['1', 0, 6], ['2', 6, 12]]) { const q = await p.evaluate((c, f) => window.facce(c, f), CHI, FACCE.slice(a, b)); writeFileSync(join(dove, 'facce-' + k + '.jpg'), Buffer.from(q.u.split(',')[1], 'base64')) }
  if (process.argv[3] === 'facce') {
    for (const [l, d] of [[0, 1.2], [1, 1.2], [1, 3], [2, 3], [2, 8]]) { const q = await p.evaluate((c, o) => window.foglio(c, o), CHI, { dist: d, fov: 30 * (d > 2 ? 1.2 / d * 1.4 : 1), angoli: [0, 40], lato: [420, 500], corpo: false, liv: l }); writeFileSync(join(dove, `livello${l}-${d}m.jpg`), Buffer.from(q.u.split(',')[1], 'base64')) }
    for (const [d, l] of [[.6, 0], [1.2, 0], [1.2, 1], [3, 1], [3, 2], [8, 2]]) console.log('costo', JSON.stringify(await p.evaluate((...a) => window.costo(...a), CHI[0], d, l)))
  }
  for (const [n, chi, o] of JSON.parse(process.argv[3]?.startsWith('[') ? process.argv[3] : 'null') ?? [['sola', CHI, { dist: .8, giu: .03, corpo: false }], ['vicino', CHI, { dist: .5, angoli: [0, 40], corpo: false }], ...(process.argv[3] === 'facce' ? [] : [['busto', CHI, { dist: 1, giu: .06 }]])]) { const q = await p.evaluate((c, o) => window.foglio(c, o), chi ?? CHI, o); writeFileSync(join(dove, n + '.jpg'), Buffer.from(q.u.split(',')[1], 'base64')); console.log(n, JSON.stringify(q.dati)) }
} catch (e) { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 500)) } finally { await b?.close().catch(() => {}); await server.close() } process.exit(male)
