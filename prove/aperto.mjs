// Il mondo aperto senza fotocamera: parte, fotografa la discesa e la seggiovia, misura i fotogrammi.
// node prove/aperto.mjs [larghezza altezza]   (con il server acceso)
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
mkdirSync('prove/uscite', { recursive: true })
const W = +(process.argv[2] ?? 412), H = +(process.argv[3] ?? 892)
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 120000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: W, height: H })
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => /error|warn/i.test(m.type()) && !/404|toNonIndexed|Motivo/.test(m.text()) && console.log('·', m.text().slice(0, 900)))
await p.goto('http://127.0.0.1:5410/'); await p.waitForFunction('window.__s?.scena', { timeout: 90000 })
await p.waitForFunction("document.body.dataset.schermo === 'casa'", { timeout: 90000 })
const t0 = Date.now(); await p.evaluate(() => document.getElementById('giretto').click())
await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 120000 }).catch(async () => console.log('non parte', await p.evaluate(() => document.body.dataset.schermo)))
console.log('avvio s', (Date.now() - t0) / 1000)
const stato = () => p.evaluate(() => { const S = window.__s.S, d = S?.d; return d && { x: Math.round(d.x), z: Math.round(d.z), v: +(d.v * 3.6).toFixed(0), pend: Math.round(d.gradi), pista: S.giro?.pista()?.n ?? null, sal: S.giro?.salita?.imp.nome ?? null, scala: +window.__s.scena.scala.toFixed(2), media: +window.__s.scena.media.toFixed(1), tri: window.__s.scena.r.info.render.triangles, chiamate: window.__s.scena.r.info.render.calls } })
const attendi = (s) => new Promise((r) => setTimeout(r, s * 1000))
for (const [i, s] of [3, 7, 10].entries()) { await attendi(s); await p.screenshot({ path: `prove/uscite/a${i + 1}.jpg`, quality: 88 }); console.log(JSON.stringify(await stato())) }
// in seggiovia: ci si mette alla base della Saxner
await p.evaluate(() => { const S = window.__s.S, i = S.R.mondo.impianti.find((q) => q.nome === 'Saxner'); S.d.metti(i.valle[0] + 3, i.valle[1] + 3, 0); S.giro.riposo = 0; window.__s.scena.ap.prepara(S.d.x, S.d.z) })
await attendi(5); await p.screenshot({ path: 'prove/uscite/a4.jpg', quality: 88 }); console.log(JSON.stringify(await stato()))
await p.click('#salta'); await attendi(2.5); await p.screenshot({ path: 'prove/uscite/a5.jpg', quality: 88 }); console.log(JSON.stringify(await stato()))
await p.click('#minimappa'); await attendi(1); await p.screenshot({ path: 'prove/uscite/a6.jpg', quality: 88 })
await b.close()
