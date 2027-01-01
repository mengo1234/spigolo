// I personaggi interi con la testa nuova, in studio. node prove/testa-attore.mjs <cartella> [chi,chi] [foto,costo,tutti]   Sul PC sempre col turno (strumenti/turno-pc.mjs).
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
const E = process.env, dove = process.argv[2], CHI = (process.argv[3] ?? 'thea,volpe').split(','), parti = (process.argv[4] ?? 'foto,costo').split(','), porta = +(E.PORTA ?? 5437); mkdirSync(dove, { recursive: true }); let male = 0
const server = await createServer({ root: process.cwd(), logLevel: 'error', server: { port: porta, strictPort: true, host: '127.0.0.1', watch: null, hmr: false } }); await server.listen(); let b
try {
  b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: +(E.ASPETTA ?? 290000), ...(E.PROFILO ? { userDataDir: E.PROFILO } : {}), args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', ...(E.ANGOLO === 'swiftshader' ? ['--enable-unsafe-swiftshader', '--no-sandbox'] : [])] }); const p = await b.newPage(); await p.setViewport({ width: 640, height: 360 })
  p.on('pageerror', (e) => { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 500)) }); p.on('console', (m) => { const t = m.text(); if (/^foto|\[testa\]|\[corpo\]/.test(t)) console.log(t); if (/Shader Error|ERROR:/.test(t)) { male = 1; console.log('ERR', t.match(/ERROR:.*/g)?.slice(0, 6).join('\n') ?? t.slice(0, 400)) } })
  await p.goto(`http://127.0.0.1:${porta}/prove/testa-attore.html`); await p.waitForFunction('window.pronto', { timeout: +(E.ASPETTA ?? 120000) }); console.log('pagina pronta')
  const DICE = 'Ma guarda chi si vede! Vieni qui, dai, fammi compagnia.', foglio = async (n, celle, col, w, h) => { const u = await p.evaluate((...a) => window.scene(...a), celle, col, w, h); writeFileSync(join(dove, n + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); console.log(n) }
  if (parti.includes('varianti')) await p.evaluate((id) => window.varianti(id), CHI[0])
  if (parti.includes('disegni')) await p.evaluate((id) => window.varianti(id, 0, true), CHI[0])
  if (parti.includes('compila')) await p.evaluate((id) => window.compila(id), CHI[0])
  if (parti.includes('foto')) for (const id of CHI) {
    await foglio(id, [[id, 'serio', null, .8, 12, .75, .02], [id, 'felice', null, 1, 12, .75, .02], [id, 'felice', DICE, .55, 25, .75, .02], [id, 'felice', DICE, 1.05, 25, .75, .02], [id, 'arrabbiato', null, 1, 12, .75, .02], [id, 'stupito', null, .7, 12, .75, .02], [id, 'triste', null, 1, 12, .75, .02], [id, 'serio', null, .8, 90, .75, .02]], 4, 400, 480)
    await foglio(id + '-prima-dopo', [[id + '*', 'felice', null, 1, 15, 1.1, .12], [id, 'felice', null, 1, 15, 1.1, .12], [id + '*', 'felice', DICE, 1.05, 40, 1.1, .12], [id, 'felice', DICE, 1.05, 40, 1.1, .12]], 4, 450, 620) }
  if (parti.includes('scollo')) for (const id of CHI) await foglio(id + '-scollo', [[id, 'serio', null, .8, 0, .8, .24], [id, 'felice', null, 1, 40, .8, .24], [id, 'serio', null, .8, 90, .8, .24], [id, 'felice', null, 1, 10, 1.8, .28]], 4, 480, 640)
  if (parti.includes('tutti')) for (const [n, az, d, giu] of [['tutti-davanti', 0, .8, .02], ['tutti-tre-quarti', 38, .8, .02], ['tutti-profilo', 88, .9, .04], ['tutti-metro', 20, 1.6, .16]]) await foglio(n, CHI.map((id) => [id, 'serio', null, .8, az, d, giu]), 4, 450, 520)
  if (parti.includes('dodici')) { const g = CHI.join('-'); await foglio('dopo-' + g, [...CHI.map((id) => [id, 'serio', null, .8, 12, .8, .03]), ...CHI.map((id) => [id, 'felice', null, 1, 50, .8, .03])], CHI.length, 480, 560); await foglio('prima-' + g, CHI.map((id) => [id + '*', 'serio', null, .8, 12, .8, .03]), CHI.length, 480, 560) }
  if (parti.includes('puntini')) for (const id of CHI) await foglio(id + '-puntini', [130, 165, 200, 235, 270, 305].map((az) => [id, 'serio', null, .8, az, .8, .12]), 3, 800, 700) // il lato in ombra col sole dietro: la stoffa non deve luccicare
  if (parti.includes('collo')) for (const id of CHI) { const u = await p.evaluate((...a) => window.collo(...a), id, [12, 60, 120, 180]); writeFileSync(join(dove, id + '-collo.jpg'), Buffer.from(u.split(',')[1], 'base64')) }
  if (parti.includes('dichi')) for (const id of CHI) console.log('di chi è', id, JSON.stringify(await p.evaluate((...a) => window.dichi(...a), id, +(E.GRADI ?? 90), (E.QUADRO ?? '330,215,90,30').split(',').map(Number))))
  if (parti.includes('costo')) for (const [id, d] of [[CHI[0], 1], [CHI[0] + '*', 1], [CHI[0], 4], [CHI[0] + '*', 4]]) console.log('costo', JSON.stringify(await p.evaluate((...a) => window.costo(...a), id, d)))
} catch (e) { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 500)) } finally { await b?.close().catch(() => {}); await server.close() } process.exit(male)
