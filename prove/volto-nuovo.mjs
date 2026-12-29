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
  for (const [n, chi, o] of JSON.parse(process.argv[3] ?? 'null') ?? [['sola', CHI, { dist: .8, giu: .03, corpo: false }], ['vicino', CHI, { dist: .5, angoli: [0, 40], corpo: false }], ['busto', CHI, { dist: 1, giu: .06 }]]) { const q = await p.evaluate((c, o) => window.foglio(c, o), chi ?? CHI, o); writeFileSync(join(dove, n + '.jpg'), Buffer.from(q.u.split(',')[1], 'base64')); console.log(n, JSON.stringify(q.dati)) }
} catch (e) { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 500)) } finally { await b?.close().catch(() => {}); await server.close() } process.exit(male)
