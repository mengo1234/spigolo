// node prove/costi.mjs (server acceso): quale pezzo del mondo aperto costa mentre si scia veloci.
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 200000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: 412, height: 892 }); p.on('pageerror', (e) => console.log('ERR', e.message))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 90000 })
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 150000 })
await new Promise((r) => setTimeout(r, 4000))
const r = await p.evaluate(() => new Promise((fine) => {
  const sc = window.__s.scena, M = sc.ap, t = {}
  const misura = (o, n) => { if (typeof o?.[n] !== 'function') { t[n] = { totale: 0, volte: 1, peggiore: 0, manca: true }; return } const f = o[n].bind(o); o[n] = (...a) => { const i = performance.now(); const v = f(...a); const d = performance.now() - i; const s = (t[n] ??= { volte: 0, totale: 0, peggiore: 0, sopra20: 0 }); s.volte++; s.totale += d; s.peggiore = Math.max(s.peggiore, d); if (d > 20) s.sopra20++; return v } }
  for (const n of ['tassello', 'aggiornaNeve', 'aggiornaRifugi', 'aggiornaSegnali', 'muoviImpianti']) misura(M, n)
  const vista = []; const conta = setInterval(() => { const i = sc.r.info.render; vista.push([i.triangles, i.calls]) }, 500)
  for (const n of ['aggiorna', 'foresta', 'raccogli', 'smista']) misura(M.boschi, n) // il bosco (src/alberi.js)
  misura(M.persone, 'passo') // la gente di feste e terrazze (src/persone.js)
  for (const n of ['scorri', 'disegna']) misura(sc, n)
  if (M.segni?.scorta) { const passo = M.segni.scorta.passo.bind(M.segni.scorta); M.segni.scorta.arredo = passo; M.segni.scorta.passo = (...a) => M.segni.scorta.arredo(...a); misura(M.segni.scorta, 'arredo') } // archi, cartelli, macchine (src/scorta.js)
  // si attraversa la zona in fretta, per far nascere tasselli, bosco e rifugi
  const S = window.__s.S; let k = 0
  const salto = setInterval(() => { const i = M.impianti[k++ % M.impianti.length]; S.giro.parti(i) }, 4000)
  setTimeout(() => { clearInterval(salto); clearInterval(conta); const v = (k) => Math.round(vista.reduce((s, q) => s + q[k], 0) / vista.length); t.vista = { totale: 0, volte: vista.length, triangoli: v(0), chiamate: v(1), peggiore: Math.max(...vista.map((q) => q[0])) }; for (const s of Object.values(t)) { s.media = +(s.totale / s.volte).toFixed(2); s.peggiore = +s.peggiore.toFixed(0); delete s.totale } fine(t) }, 24000)
}))
console.table ? console.log(Object.entries(r).map(([n, s]) => `${n.padEnd(16)} ${JSON.stringify(s)}`).join('\n')) : 0
await b.close()
