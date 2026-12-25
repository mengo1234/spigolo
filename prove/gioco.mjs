// Il gioco con il riconoscimento vero: salti, posizione a uovo, ritardo, fotogrammi. node prove/gioco.mjs [pista] [LxA]
import puppeteer from 'puppeteer-core'
import { writeFileSync, mkdirSync } from 'node:fs'
mkdirSync('prove/uscite', { recursive: true })
const pista = process.argv[2] ?? 'parco', [w, h] = (process.argv[3] ?? '412x915').split('x').map(Number)
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 2 })
p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log('·', m.text().slice(0, 300))); p.on('pageerror', (e) => console.log('ERR', e.message))
const dormi = (ms) => new Promise((r) => setTimeout(r, ms)), foto = async (n) => writeFileSync(`prove/uscite/${n}.jpg`, await p.screenshot({ type: 'jpeg', quality: 85 }))
await p.goto('http://127.0.0.1:5410/'); await p.waitForFunction("document.body.dataset.vivo", { timeout: 40000 }); await dormi(1500); await foto('g_casa')
await p.addScriptTag({ type: 'module', url: '/prove/attore.js' }); await p.waitForFunction('window.attore')
await p.evaluate(() => attore.posa(attore.POSE.dritto)); p.evaluate((i) => __s.avvia(__s.GARE.find((l) => l.id === i)), pista)
await p.waitForFunction("window.__s && __s.S?.passo === 'sci'", { timeout: 60000 }); await p.evaluate(() => attore.posa({}))
await p.waitForFunction("window.__s && __s.S?.fase === 'scia'", { timeout: 40000 })
await p.evaluate(() => { window.detti = []; window.quadri = []; let u = performance.now(); const f = (t) => { quadri.push(t - u); u = t; requestAnimationFrame(f) }; requestAnimationFrame(f)
  new MutationObserver(() => { const a = document.getElementById('avviso'); if (a.className.includes('su') && detti.at(-1)?.[1] !== a.textContent) detti.push([__s.S?.tempo.toFixed(1), a.textContent]) }).observe(document.getElementById('avviso'), { attributes: true, childList: true }) })
await dormi(2500); await foto('g_scia')
const salti = []
for (let i = 0; i < 4; i++) {
  const r = await p.evaluate(async () => { attore.salta(); const t0 = performance.now(); let su = 0, alto = 0; while (performance.now() - t0 < 1400) { const d = __s.S.d; if (d.aria && !su) su = performance.now() - t0; if (d.aria) alto = Math.max(alto, d.y - d.terreno(d.x, d.s)); await new Promise((r) => setTimeout(r, 8)) } return [Math.round(su), alto.toFixed(2)] })
  salti.push(r); if (i === 0) { await p.evaluate(() => attore.salta()); await dormi(420); await foto('g_salto') } await dormi(1500)
}
console.log('salti [ms allo stacco, altezza in gioco m]', JSON.stringify(salti))
const rit = []
for (let i = 0; i < 6; i++) {
  await p.evaluate(() => attore.subito({ piega: 35 })); await dormi(900)
  rit.push(await p.evaluate(async () => { const prima = __s.S.fluida.piegaS; attore.subito({ piega: 80 }); const t0 = performance.now(); while (performance.now() - t0 < 1500) { if (__s.S.fluida.piegaS - prima > 18) break; await new Promise((r) => requestAnimationFrame(r)) } return Math.round(performance.now() - t0) }))
}
console.log('ritardo dal gesto allo schermo (metà piega), ms', JSON.stringify(rit))
await p.evaluate(() => attore.posa({ piega: 85 })); await dormi(2500); await foto('g_uovo'); console.log('uovo', await p.evaluate(() => JSON.stringify([piegaN.textContent, __s.S.d.raccolto.toFixed(2), pendenza.textContent, vel.textContent])))
await p.evaluate(() => attore.posa({}))
await p.evaluate(() => { window.pilota = setInterval(() => { const S = __s.S, d = S?.d; if (!d) return; const o = S.lezione.gara.oggetti[S.io]; const mira = o ? Math.atan2(o.l - d.x, Math.max(6, o.s - d.s)) - d.rotta : -d.rotta, e = Math.max(-20, Math.min(20, mira * 60)); attore.posa({ spigolo: e, angolazione: e * 0.8, piega: 45 }) }, 100) })
await dormi(12000); await foto('g_curve')
console.log('punti', await p.evaluate(() => JSON.stringify([punti.textContent, __s.S.porte, __s.S.gettoni, Math.round(__s.S.d.s), __s.S.fase, __s.posa.ms.toFixed(0), __s.posa.fps.toFixed(0)])))
console.log('fotogrammi ms: medio/p95/p99', await p.evaluate(() => { const q = quadri.slice(30).sort((a, b) => a - b); return [(q.reduce((a, b) => a + b) / q.length).toFixed(1), q[q.length * 0.95 | 0].toFixed(0), q[q.length * 0.99 | 0].toFixed(0)].join(' / ') }))
await p.evaluate(() => { __s.S.d.s = __s.S.lezione.gara.lunga - 15 }); await p.waitForFunction("document.body.dataset.schermo==='fine'", { timeout: 20000 }); await dormi(1500); await foto('g_fine')
console.log('avvisi', JSON.stringify(await p.evaluate(() => detti)))
await b.close()
