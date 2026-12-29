// I Krampus vivi nel loro villaggio, in studio, con l'aggancio vero del gioco. node prove/krampus-vivi.mjs <cartella> [fuoco,visi,cammina,sguardo,salto,scia,letto,tavola]   Sul PC sempre col turno (strumenti/turno-pc.mjs).
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
const E = process.env, dove = process.argv[2], porta = +(E.PORTA ?? 5439); mkdirSync(dove, { recursive: true }); let male = 0
const FERMI = "for (const k of KS.K.L) { k.b = { fame: 0, sonno: 0, noia: 0, freddo: 0, solo: 0, stanco: 0 }; if (Math.hypot(k.x - 214, k.z - 1322) > 15 || k.stato !== 'siede') { const p = KS.K.banda.P.fuoco[k.i]; Object.assign(k, { x: p.x, z: p.z, rotta: p.giro, v: 0, alto: 0, volo: null, salta_: false, fermo: null, fase: null, capanna: null, nascosto: false, casa: false, cerca: null, sci: false, meta: null, strada: [], dopo: null, sta: p, stato: 'siede', tempo: 60 }); KS.vivi.get(k.id)?.guida?.torna() } } KS.K.con = null;"
export const SCENE = {
  fuoco: { fare: FERMI, prima: 4, n: 4, ogni: 1.5, col: 2, w: 960, h: 600, occhio: [{ x: 214, z: 1322 }, 20, 7.5, 2.6, .8, 45] },
  visi: { n: 4, ogni: 1, col: 2, w: 800, h: 600, occhio: ['murl', 15, 2.2, 1.3, 1.0, 40] },
  cammina: { fare: FERMI + "KS.K.banda.comincia(KS.K.banda.di('zottel'), 'mangia')", n: 12, ogni: .6, col: 4, w: 480, h: 480, occhio: ['zottel', 60, 4.5, 1.5, .9, 40] },
  sguardo: { fare: FERMI + "const k = KS.K.banda.di('vroni'); KS.K.quiete = 0; D.x = k.x + 6 * Math.sin(k.rotta); D.z = k.z - 6 * Math.cos(k.rotta)", tu: { guarda: 'vroni' }, n: 12, ogni: .7, col: 4, w: 480, h: 480, occhio: ['vroni', 70, 4.5, 1.5, 1, 45] },
  salto: { fare: FERMI + "const b = KS.K.banda, k = b.di('zack'), R = b.P.rampe.find((r) => r.id === 'est'); D.x = 260; b.comincia(k, 'park'); k.rampa = R; k.guarda_ = false; k.x = R.ingresso.x; k.z = R.ingresso.z; k.rotta = R.ingresso.giro; k.meta = { ...R.ingresso }; k.strada = []; k.dopo = 'rampa'", prima: 2.2, n: 16, ogni: .3, col: 4, w: 480, h: 400, occhio: ['zack', 80, 6, 1.4, .9, 45] },
  scia: { fare: "const b = KS.K.banda, k = b.di('murl'); b.stato(k, 'scia'); k.meta = null; k.strada = []; k.s = 430; k.l = 0; k.v = 9; k.preso = true; const p = b.via.p(430); k.x = p[0]; k.z = p[1]", n: 12, ogni: .4, col: 4, w: 480, h: 400, occhio: ['murl', 40, 6, 1.6, .9, 45] },
  tavola: { fare: FERMI + "for (const k of KS.K.L) KS.K.banda.comincia(k, 'mangia')", prima: 22, n: 4, ogni: 1.5, col: 2, w: 960, h: 600, occhio: [{ x: 205.5, z: 1321.5 }, 200, 6, 2.3, .8, 45] },
  letto: { fare: FERMI + "const b = KS.K.banda, k = b.di('murl'); k.b.sonno = 1; b.comincia(k, 'dorme')", prima: 14, n: 12, ogni: 1.5, col: 4, w: 480, h: 400, occhio: ['murl', 30, 2.2, 1.5, .8, 60] },
}
const quali = (process.argv[3] ?? Object.keys(SCENE).join()).split(','), server = await createServer({ root: process.cwd(), logLevel: 'error', server: { port: porta, strictPort: true, host: '127.0.0.1', watch: null, hmr: false } }); await server.listen(); let b
try {
  b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 200000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] }); const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 })
  p.on('pageerror', (e) => { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 700)) }); p.on('console', (m) => { const t = m.text(); if (m.type() === 'error' || /Shader Error|ERROR:/.test(t)) { male = 1; console.log('ERR', t.slice(0, 700)) } })
  await p.goto(`http://127.0.0.1:${porta}/prove/krampus-vivi.html`); await p.waitForFunction('window.pronto', { timeout: 150000 }); console.log('pagina pronta'); console.log('nati', (await p.evaluate(() => window.nascono())).join(' '), '· un quadro', await p.evaluate(() => window.costo()), 'ms di conti')
  for (const n of quali) { try { const u = await p.evaluate((q) => window.striscia(q), SCENE[n]); writeFileSync(join(dove, n + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); console.log('foto', n) } catch (e) { male = 1; console.log('ERR', n, String(e.stack ?? e).slice(0, 700)) } }
} catch (e) { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 700)) } finally { await b?.close().catch(() => {}); await server.close() } process.exit(male)
