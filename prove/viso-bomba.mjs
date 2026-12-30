// Bomba accanto a Loris e Kassian. node prove/viso-bomba.mjs <cartella> bomba [volto,lati,casco,fa,numeri]
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
const E = process.env, dove = process.argv[2], CHI = (process.argv[3] ?? 'bomba').split(','), parti = (process.argv[4] ?? 'volto,lati').split(','), porta = +(E.PORTA ?? 5473), SEI = ['fronte', 'dietro', 'ombra', 'tramonto', 'notte', 'rifugio']; mkdirSync(dove, { recursive: true }); let male = 0
const server = await createServer({ root: process.cwd(), logLevel: 'error', server: { port: porta, strictPort: true, host: '127.0.0.1', watch: null, hmr: false } }); await server.listen(); let b
try {
  b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', ...(E.ANGOLO === 'swiftshader' ? ['--enable-unsafe-swiftshader', '--no-sandbox'] : [])] }); const p = await b.newPage(); await p.setViewport({ width: 640, height: 360 })
  p.on('pageerror', (e) => { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 500)) }); p.on('console', (m) => { const t = m.text(); if (/^foto|\[testa\]|\[corpo\]|\[viso|luce: manca/.test(t)) console.log(t); if (/Shader Error|ERROR:/.test(t)) { male = 1; console.log('ERR', t.match(/ERROR:.*/g)?.slice(0, 6).join('\n') ?? t.slice(0, 400)) } })
  await p.goto(`http://127.0.0.1:${porta}/prove/viso-bomba.html`); await p.waitForFunction('window.pronto', { timeout: 180000 }); console.log('pagina pronta')
  const foglio = async (n, celle, col, w, h, palla = true) => { const u = await p.evaluate((...a) => window.scene(...a), celle, col, w, h, palla); writeFileSync(join(dove, n + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); console.log(n) }
  const N = (id, ...q) => [id, ...q], riga = (l, u, az, d = .75, giu = .03) => [N('loris', l, u, null, 1, az, d, giu), N('bomba', l, u, null, 1, az, d, giu), N('kassian', l, u, null, 1, az, d, giu)]
  // Tappa A: testa nuda, tre persone per riga
  if (parti.includes('volto')) await foglio('A1-luci', [['fronte', 'serio', 0], ['fronte', 'felice', 45], ['ombra', 'serio', 20]].flatMap((q) => riga(...q)), 3, 560, 620, false)
  if (parti.includes('lati')) await foglio('A2-lati', [N('bomba', 'fronte', 'serio', null, 1, 90, .75, .03), N('bomba', 'fronte', 'serio', null, 1, 180, .8, .03), N('bomba', 'tramonto', 'serio', null, 1, 35, .75, .03), N('bomba', 'dietro', 'felice', null, 1, -40, .75, .03), N('bomba', 'rifugio', 'felice', null, 1, 25, .75, .03), N('bomba', 'fronte', 'serio', null, 1, 30, 1.6, .15)], 3, 560, 620, false)
  // Il foglio per il voto: di fronte, tre quarti e profilo a un metro, al sole, in ombra e di notte; bocca chiusa e mentre parla
  if (parti.includes('voto')) for (const [n, frase] of [['V1-chiusa', null], ['V2-parla', 'Oh, ma che spettacolo! Dai che andiamo.']]) await foglio(n, ['fronte', 'ombra', 'notte'].flatMap((l) => [0, 45, 90].map((az) => N('bomba', l, 'serio', frase, frase ? .9 : 1, az, 1, .02, 24))), 3, 640, 680, false)
  // Tappa B: quello che ha in testa e quello che fa
  if (parti.includes('casco')) await foglio('B1-testa', [['casco', 0], ['casco', 60], ['casco', 150], ['su', 20], ['pompon', 20], ['pompon', 120]].map(([c, az]) => N('bomba', 'fronte', 'serio', null, 1, az, .85, .03, 30, c)), 3, 560, 620, false)
  if (parti.includes('fa')) await foglio('B2-fa', [N('bomba', 'fronte', 'felice', 'Oh, ma che spettacolo! Dai che andiamo.', .5, 15, .6, .05), N('bomba', 'fronte', 'felice', 'Oh, ma che spettacolo! Dai che andiamo.', .9, 15, .6, .05), N('bomba', 'ombra', 'arrabbiato', null, 1, 15, .6, .04), ...['apre', 'beve', 'sorride'].map((f) => N('bomba', 'fronte', 'serio', null, 1, 25, .6, .04, 30, 'nudo', f))], 3, 560, 620, false)
  if (parti.includes('numeri')) for (const id of CHI) { const R = {}; for (const l of SEI) { R[l] = await p.evaluate((...a) => window.numeri(...a), id, l); console.log('numeri', id, l, JSON.stringify(R[l])) }
    for (const fa of [null, 'apre']) { const buio = await p.evaluate((...a) => window.numeri(...a), id, 'buio', fa); console.log('numeri', id, 'buio', fa ?? 'chiusa', JSON.stringify(buio)); if (!(buio.punti > 5000) || !(buio.massimo <= 1e-4) || buio.rotti) { male = 1; console.log('no: a luci spente', id, 'fa luce', buio.massimo, 'rotti', buio.rotti, 'punti', buio.punti) } } }
} catch (e) { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 500)) } finally { await b?.close().catch(() => {}); await server.close() } process.exit(male)
