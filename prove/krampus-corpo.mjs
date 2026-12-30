// I Krampus in studio. node prove/krampus-corpo.mjs <cartella> [capo,destro] [visi,interi,mosso,costo,voto]   Le foto sul PC, corsia veloce: SECCA=1 e turno-pc.mjs, 3 minuti al massimo. La parte costo non in SECCA: accanto a una partita i tempi sono falsi, serve MISURA=1 nella fila normale.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
const E = process.env, dove = process.argv[2], CHI = (process.argv[3] ?? 'capo,destro').split(','), parti = (process.argv[4] ?? 'visi,interi,mosso,costo').split(','), porta0 = +(E.PORTA ?? 5438); mkdirSync(dove, { recursive: true }); let male = 0
const server = await createServer({ root: process.cwd(), logLevel: 'error', server: { port: porta0, strictPort: false, host: '127.0.0.1', watch: null, hmr: false } }); await server.listen(); const porta = server.httpServer.address().port; let b
try {
  b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: +(E.ASPETTA ?? 290000), ...(E.PROFILO ? { userDataDir: E.PROFILO } : {}), args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', ...(E.ANGOLO === 'swiftshader' ? ['--enable-unsafe-swiftshader', '--no-sandbox'] : [])] }); const p = await b.newPage(); await p.setViewport({ width: 640, height: 360 })
  p.on('pageerror', (e) => { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 500)) }); p.on('console', (m) => { const t = m.text(); if (/^foto/.test(t)) console.log(t); if (/Shader Error|ERROR:/.test(t)) { male = 1; console.log('ERR', t.match(/ERROR:.*/g)?.slice(0, 6).join('\n') ?? t.slice(0, 400)) } })
  await p.goto(`http://127.0.0.1:${porta}/prove/krampus-corpo.html`); await p.waitForFunction('window.pronto', { timeout: +(E.ASPETTA ?? 120000) }); console.log('pagina pronta')
  const foglio = async (n, celle, col, w, h) => { const u = await p.evaluate((...a) => window.scene(...a), celle, col, w, h); writeFileSync(join(dove, n + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); console.log(n) }
  for (const id of CHI) {
    if (parti.includes('visi')) await foglio(id + '-visi', [[id, 'fermo', .8, 8, 1.25, 1.74, 30], [id, 'fermo', .8, 42, 1.25, 1.74, 30], [id, 'fermo', .8, 88, 1.35, 1.74, 32], [id, 'fermo', .8, 22, .75, 1.68, 24, 1]], 2, 800, 760)
    if (parti.includes('interi')) await foglio(id + '-intero', [[id, 'fermo', .8, 10, 5, 1.12, 28], [id, 'agguato', .8, 40, 5, 1.12, 28], [id, 'fermo', .8, 160, 5, 1.12, 28]], 3, 640, 1000)
    if (parti.includes('mosso')) await foglio(id + '-mosso', [[id, 'corre', 1.5, 70, 5, 1.12, 28], [id, 'corre', 1.72, 200, 5, 1.12, 28], [id, 'fermo', .8, 180, 1.5, 1.0, 34]], 3, 640, 900)
    if (parti.includes('parla')) await foglio(id + '-parla', [[id, 'chino', .8, 90, 1.7, 1.62, 30], [id, 'chino', .8, 45, 1.7, 1.62, 30], [id, 'fermo', .8, 90, 1.7, 1.66, 30], [id, 'chino', .8, 5, 1.7, 1.62, 30]], 4, 480, 640)
    if (parti.includes('bocca')) await foglio(id + '-bocca', [[id, 'fermo', .8, 10, 1.5, 1.60, 30, 0], [id, 'fermo', .8, 10, 1.5, 1.60, 30, 1], [id, 'fermo', .8, 60, 1.5, 1.60, 30, 0], [id, 'fermo', .8, 60, 1.5, 1.60, 30, 1]], 4, 480, 560)
    if (parti.includes('bocca') || parti.includes('passaggi')) { const { foglio: u, R } = await p.evaluate((q) => window.passaggi(q), id); writeFileSync(join(dove, id + '-passaggi.jpg'), Buffer.from(u.split(',')[1], 'base64')); for (const n in R) console.log('passaggio', id, n, JSON.stringify(R[n])) }
    if (parti.includes('voto') || parti.includes('buio')) { if (parti.includes('voto')) { const u = await p.evaluate((q) => window.voto(q), id); writeFileSync(join(dove, id + '-voto.jpg'), Buffer.from(u.split(',')[1], 'base64')) } const b = await p.evaluate((q) => window.buio(q), id); console.log('buio', id, JSON.stringify(b)); if (!(b.punti > 5000) || b.massimo > 1e-4) { male = 1; console.log('no: a luci spente fa luce', id, b.massimo) } }
    if (parti.includes('busto')) { const u = await p.evaluate((q) => window.busto(q), id); writeFileSync(join(dove, id + '-busto.jpg'), Buffer.from(u.split(',')[1], 'base64')) }
    if (parti.includes('costo')) for (const d of [1.5, 5, 12, 25]) console.log('costo', JSON.stringify(await p.evaluate((...a) => window.costo(...a), id, d))) }
} catch (e) { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 500)) } finally { await b?.close().catch(() => {}); await server.close() } process.exit(male)
