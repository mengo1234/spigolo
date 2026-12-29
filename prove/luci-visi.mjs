// I visi nelle sei luci del gioco accanto a una palla grigia, e la prova a numeri. node prove/luci-visi.mjs <cartella> [chi,chi] [foto,numeri]   Nella nuvola: ANGOLO=swiftshader
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
const E = process.env, dove = process.argv[2], CHI = (process.argv[3] ?? 'loris,thea').split(','), parti = (process.argv[4] ?? 'foto,numeri').split(','), porta = +(E.PORTA ?? 5439), SEI = ['fronte', 'dietro', 'ombra', 'tramonto', 'notte', 'rifugio']; mkdirSync(dove, { recursive: true }); let male = 0
const server = await createServer({ root: process.cwd(), logLevel: 'error', server: { port: porta, strictPort: true, host: '127.0.0.1', watch: null, hmr: false } }); await server.listen(); let b
try {
  b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', ...(E.ANGOLO === 'swiftshader' ? ['--enable-unsafe-swiftshader', '--no-sandbox'] : [])] }); const p = await b.newPage(); await p.setViewport({ width: 640, height: 360 })
  p.on('pageerror', (e) => { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 500)) }); p.on('console', (m) => { const t = m.text(); if (/^foto|\[testa\]|\[corpo\]|luce: manca/.test(t)) console.log(t); if (/Shader Error|ERROR:/.test(t)) { male = 1; console.log('ERR', t.match(/ERROR:.*/g)?.slice(0, 6).join('\n') ?? t.slice(0, 400)) } })
  await p.goto(`http://127.0.0.1:${porta}/prove/luci-visi.html`); await p.waitForFunction('window.pronto', { timeout: 180000 }); console.log('pagina pronta')
  const foglio = async (n, celle, col, w, h, palla = true) => { const u = await p.evaluate((...a) => window.scene(...a), celle, col, w, h, palla); writeFileSync(join(dove, n + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); console.log(n) }
  if (parti.includes('foto')) for (const id of CHI) await foglio('luci-' + id.replace('*', '-vecchia'), [12, 50].flatMap((az) => SEI.map((l) => [id, l, 'serio', null, .8, az, .9, .02])), 6, 400, 460)
  if (parti.includes('numeri')) for (const id of CHI) { const R = {}; for (const l of SEI) { R[l] = await p.evaluate((...a) => window.numeri(...a), id, l); console.log('numeri', id, l, JSON.stringify(R[l])) }
    const buio = await p.evaluate((...a) => window.numeri(...a), id, 'buio'); console.log('numeri', id, 'buio', JSON.stringify(buio)); if (!(buio.punti > 5000) || buio.massimo > 1e-4) { male = 1; console.log('no: a luci spente', id, 'fa luce', buio.massimo, 'punti', buio.punti) } }
} catch (e) { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 500)) } finally { await b?.close().catch(() => {}); await server.close() } process.exit(male)
