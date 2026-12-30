// Le teste vere dei bambini accanto a uno dei dodici. node prove/teste-bimbi.mjs <cartella> <chi,chi> <confronto,luci,distanze,buio> [compagno]   Nella nuvola: ANGOLO=swiftshader
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { createServer } from 'vite'
const E = process.env, dove = process.argv[2], CHI = process.argv[3].split(','), parti = process.argv[4].split(','), CON = process.argv[5] ?? 'milo', porta = +(E.PORTA ?? 5467); mkdirSync(dove, { recursive: true }); let male = 0
// la cartella node_modules è di tutti i worktree: con la cache in comune vite rifà ogni volta la lista delle librerie, più di 40 secondi
const server = await createServer({ root: process.cwd(), logLevel: 'error', cacheDir: join(tmpdir(), 'vite-teste-bimbi'), optimizeDeps: { entries: ['prove/teste-bimbi.html'] }, server: { port: porta, strictPort: true, host: '127.0.0.1', watch: null, hmr: false } }); await server.listen(); let b
if (parti.includes('scalda')) { const t = Date.now(); for (const u of ['prove/teste-bimbi.html', 'src/testa-nuova.js', 'src/persone-corpo.js']) await (await fetch(`http://127.0.0.1:${porta}/${u}`)).text(); await new Promise((f) => setTimeout(f, 4000)); console.log('server caldo in', Date.now() - t, 'ms'); await server.close(); process.exit(0) }
try {
  b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, ...(E.PROFILO ? { userDataDir: E.PROFILO } : {}), protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', ...(E.ANGOLO === 'swiftshader' ? ['--enable-unsafe-swiftshader', '--no-sandbox'] : [])] }); const p = await b.newPage(); await p.setViewport({ width: 640, height: 360 })
  p.on('pageerror', (e) => { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 500)) }); p.on('console', (m) => { const t = m.text(); if (/^foto|\[testa\]|\[corpo\]/.test(t)) console.log(t.slice(0, 300)); if (/Shader Error|ERROR:/.test(t)) { male = 1; console.log('ERR', t.match(/ERROR:.*/g)?.slice(0, 6).join('\n') ?? t.slice(0, 400)) } })
  await p.goto(`http://127.0.0.1:${porta}/prove/teste-bimbi.html`); await p.waitForFunction('window.pronto', { timeout: 300000 })
  const foglio = async (n, ...a) => { const u = await p.evaluate((...x) => window.scene(...x), ...a); writeFileSync(join(dove, n + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); console.log('fatto', n) }
  if (parti.includes('confronto')) for (const n of CHI) await foglio('confronto-' + n, [[n, 'fronte', 8], [CON, 'fronte', 8], [n, 'ombra', 40], [CON, 'ombra', 40], [n, 'fronte', 88], [CON, 'fronte', 88]].map((q) => [...q, .9, .01, 24]), 4, 560, 620, false)
  if (parti.includes('tutti')) await foglio('tutti', [[8, 'fronte', 0], [45, 'ombra', .5], [88, 'fronte', 0]].flatMap(([a, l, q]) => [...CHI, CON].map((n) => [n, l, a, 1, .02, 22, q])), CHI.length + 1, 380, 440, false)
  if (parti.includes('distanze')) await foglio('distanze', [[1, .04, 24], [3, .14, 14], [8, .3, 11]].flatMap(([d, g, f]) => [...CHI, CON].map((n) => [n, 'fronte', 15, d, g, f])), CHI.length + 1, 300, 340, false)
  if (parti.includes('luci')) await foglio('luci', CHI.slice(0, 3).flatMap((n) => ['fronte', 'dietro', 'ombra', 'tramonto', 'notte', 'rifugio'].map((l) => [n, l, 12, .9, .02, 26])), 6, 360, 400, true)
  if (parti.includes('buio')) for (const n of CHI) { const q = await p.evaluate((n) => window.buio(n), n); console.log('buio', n, JSON.stringify(q)); if (q.massimo > 1e-4 || !(q.punti > 2000)) { male = 1; console.log('no: a luci spente', n, 'fa luce o non si vede') } }
} catch (e) { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 500)) } finally { await b?.close().catch(() => {}); await server.close() } console.log(male ? 'NON riuscita' : 'riuscita'); process.exit(male)
