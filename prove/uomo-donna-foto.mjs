// Uomo e donna in giacca nello studio, davanti e di lato, programma vero e svelto, in un foglio solo.   USCITE=cartella node prove/uomo-donna-foto.mjs
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const E = process.env, v = await (await createServer({ cacheDir: join(tmpdir(), 'vite-figure-foto'), server: { port: 5900 + process.pid % 90, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' })).listen(), b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1500000, args: ['--enable-gpu', '--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist'] })
const F = []; let male = 0
try { const p = await b.newPage(); p.setDefaultTimeout(900000); await p.setViewport({ width: 480, height: 800 })
  p.on('console', (m) => { if (/Shader Error|not compiled|ERROR:/.test(m.text())) { male++; console.log('NO', m.text().slice(0, 900)) } }); p.on('pageerror', (e) => { male++; console.log('NO', e.message) })
  await p.goto(`http://127.0.0.1:${v.httpServer.address().port}/prove/persone-studio.html`); await p.waitForFunction('window.pronto')
  for (const q of ['vero', 'svelto']) for (const [t, s, az] of [['sciatore', 3, 0], ['sciatore', 3, 90], ['sciatrice', 6, 0], ['sciatrice', 6, 90]]) { await p.evaluate(async (q, t, s, az) => { const { Corpo, AZIONI } = await import('/src/movimenti.js'), { calza } = await import('/src/scarpe-passo.js'); ST.K.passaA(q === 'svelto' ? { RIPIEGO: '' } : { CON_FERITE: '' }); ST.pulisci(); const { spec, posa, riga } = ST.aggiungi(t, s), c = new Corpo(posa, s, .85); calza(c, spec, {}); const m = { v: 1.2, fa: 'sta', bicchiere: 1, tavolo: .74, quota: .45, b: 0 }
    for (let n = 0; n < 90; n++) { c.fermi = false; c.va = c.vx = c.vz = 0; m.b = n / 30; AZIONI.sta(c, n / 60, m); c.quadro(1 / 60, riga) } ST.scatta([c.x, .95, c.z], az + c.giro * 180 / Math.PI, 3.4, .12, 38) }, q, t, s, az); F.push(await p.screenshot({ type: 'png', encoding: 'base64' })); console.log(q, t, az) }
  const u = await p.evaluate(async (F) => { const t = document.createElement('canvas'); t.width = 1920; t.height = 1600; const x = t.getContext('2d'); for (const [i, f] of F.entries()) { const m = new Image(); m.src = 'data:image/png;base64,' + f; await m.decode(); x.drawImage(m, i % 4 * 480, (i >> 2) * 800) } return t.toDataURL('image/jpeg', .93) }, F); writeFileSync((E.USCITE ?? 'prove/uscite') + '/uomo-donna.jpg', Buffer.from(u.split(',')[1], 'base64'))
} finally { await b.close(); await v.close() } console.log(male ? 'ROTTO' : 'finito'); process.exit(male ? 1 : 0)
