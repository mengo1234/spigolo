// Foto della corsa vera: un gettone preso, la pedana che arriva, la spinta appena presa e quella piena. node prove/spinta-foto.mjs cartella (server acceso)
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
const cartella = process.argv[2] ?? 'prove/uscite/spinta', solo = process.argv[3]?.split(','), PORTA = process.env.PORTA ?? 5410; mkdirSync(cartella, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: 704, height: 528 }); p.setDefaultTimeout(600000); p.on('pageerror', (e) => console.log('ERR', e.stack?.slice(0, 400)))
await p.goto(`http://127.0.0.1:${PORTA}/`); await p.waitForFunction('document.body.dataset.vivo'); await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'"); await new Promise((r) => setTimeout(r, 1500))
await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)) { visibility: hidden !important } .schermo, .schermo * { visibility: hidden !important }' })
await p.evaluate(() => { const s = window.__s, X = s.S.R.extra, d = s.S.d; window.MO = { s, X, d }
  // si va dritti a passo fisso: dt per dt avanzano gettoni e pedane, e la scena si disegna una volta sola alla fine
  window.VAI = (x, z, rotta, v, secondi) => { s.S.giro.vai(x, z, rotta); d.v = v; d.immune = 9; for (let t = 0; t < secondi; t += 1 / 60) { d.x += Math.sin(rotta) * d.v / 60; d.z -= Math.cos(rotta) * d.v / 60; d.y = s.S.R.altezza?.(d.x, d.z) ?? s.scena.ap.altezza(d.x, d.z); d.rotta = rotta; X.segnali.passo(1 / 60, d); X.giochi.pedane.passo(1 / 60, d) } }
})
const scatta = async (nome, f) => { if (solo && !solo.includes(nome)) return; const r = await p.evaluate(f); await p.screenshot({ path: `${cartella}/${nome}.jpg`, type: 'jpeg', quality: 90 }); console.log(nome, JSON.stringify(r ?? '')) }
for (const [nome, dopo, v] of [['arriva', 0.05, 12], ['presa', 1.0, 12], ['piena', 1.7, 14]]) await scatta(nome, `(() => { const { X, d } = MO, o = X.giochi.pedane.lista[0], r = Math.atan2(o.tx, -o.tz); o.calda = 0; VAI(o.x - o.tx * 10, o.z - o.tz * 10, r, ${v}, ${dopo}); return [d.v, d.turbo] })()`)
for (const [nome, dopo] of [['gettoni', 0.05], ['gettone_preso', 0.62], ['gettone_scoppio', 0.98]]) await scatta(nome, `(() => { const { X, d } = MO, M = X.segnali.monete, a = M[0], b = M[1], l = Math.hypot(b.x - a.x, b.z - a.z), tx = (b.x - a.x) / l, tz = (b.z - a.z) / l; for (const m of M) m.presa = 0; X.giochi.pedane.tempo = 0; d.turbo = 0; VAI(a.x - tx * 6, a.z - tz * 6, Math.atan2(tx, -tz), 9, ${dopo}); return [d.v, X.segnali.fila] })()`)
await b.close()
