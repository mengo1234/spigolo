// Il foglio della chioma da vicino delle donne, accanto a Thea. Sul PC, prova secca: SECCA=1 node …/turno-pc.mjs chiome-donne --minuti 3 -- node prove/chioma-donna.mjs [guarda|vicino|voto]
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
const E = process.env, dove = join(E.USCITE ?? 'prove/uscite/spigolo', 'chioma-donna'), che = process.argv[2] ?? 'guarda'; mkdirSync(dove, { recursive: true }); let male = 0, b
const server = await createServer({ root: process.cwd(), logLevel: 'error', server: { port: 5461 + process.pid % 400, strictPort: false, host: '127.0.0.1', watch: null, hmr: false } }); await server.listen(); const porta = server.httpServer.address().port
try {
  b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1200000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', ...(E.ANGOLO === 'swiftshader' ? ['--enable-unsafe-swiftshader', '--no-sandbox'] : [])] }); const p = await b.newPage(); await p.setViewport({ width: 640, height: 480 })
  p.on('pageerror', (e) => { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 500)) }); p.on('console', (m) => { const t = m.text(); if (/^\[tempo/.test(t)) console.log(t); if (/Shader Error|ERROR:/.test(t)) { male = 1; console.log('ERR', t.match(/ERROR:.*/g)?.slice(0, 6).join('\n') ?? t.slice(0, 500)) } else if (/^\[(visi|chioma)/.test(t)) console.log(t.slice(0, 300)) })
  await p.goto(`http://127.0.0.1:${porta}/prove/chioma-donna.html`); await p.waitForFunction('window.pronto', { timeout: 600000 })
  const f = async (n, righe, o) => { const q = await p.evaluate((x, y) => window.foglio(x, y), righe, o); writeFileSync(join(dove, n + '.jpg'), Buffer.from(q.u.split(',')[1], 'base64')); console.log(n, JSON.stringify(q.dati)) }
  const castano = { scuro: [.060, .032, .018], chiaro: [.34, .205, .118] }, lei = { tipo: 'sciatrice', seme: 57, taglio: 'lungomosso', tinte: castano }, thea = { tipo: 'sciatrice', seme: 57, thea: 1 }
  if (che !== 'vicino') await f('lungo-mosso', [['lungo mosso castano, sole', lei, 'sole'], ['lungo mosso castano, ombra', lei, 'ombra'], ['Thea, sole', thea, 'sole'], ['Thea, ombra', thea, 'ombra']])
  if (che !== 'guarda') await f('vicino', [['lungo mosso castano, sole', lei, 'sole'], ['sole dietro', lei, 'dietro'], ['Thea, sole', thea, 'sole']], { angoli: [0, 35], lato: [760, 760], dist: .95, fov: 20, giu: 0 })
} catch (e) { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 600)) } finally { await b?.close().catch(() => {}); await server.close() } process.exit(male)
