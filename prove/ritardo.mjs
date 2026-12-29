// node prove/ritardo.mjs [parco] (server acceso, PORTA): quanto passa fra il gesto dell'attore e quello che si vede, e quanto trema da fermo.
// Si prova sulla pista della prima lezione, liscia: nello snowpark (parco) salti e atterraggi muovono le gambe per conto loro e
// sporcano la misura. «lettura» è la misura del corpo di quel quadro, «sciatore» le gambe disegnate. Il PC carico allunga tutto:
// per i filtri da soli c'è prove/replica.mjs.
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 2 })
p.on('pageerror', (e) => console.log('ERR', e.message))
const dormi = (ms) => new Promise((r) => setTimeout(r, ms))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo", { timeout: 40000 })
await p.addScriptTag({ type: 'module', url: '/prove/attore.js' }); await p.waitForFunction('window.attore')
await p.evaluate(() => attore.posa(attore.POSE.dritto)); p.evaluate((parco) => __s.avvia(parco ? __s.GARE.find((l) => l.id === 'parco') : __s.LEZIONI.find((l) => l.id === 'spigolo')), process.argv[2] === 'parco')
await p.waitForFunction("window.__s && __s.S?.passo === 'sci'", { timeout: 60000 }); await p.evaluate(() => attore.posa({}))
await p.waitForFunction("window.__s && __s.S?.fase === 'scia'", { timeout: 40000 }); await dormi(2000)
// L'attore si muove di continuo: il ritardo è lo sfasamento che fa combaciare meglio quello che fa con quello che si vede.
async function sfasamento(tipo, ampiezza, hz, volta = 0) {
  const { vero, visto, buco } = await p.evaluate(async (tipo, A, hz) => {
    const vero = [], visto = [], t0 = performance.now(); let ultima = null, quando = t0, buco = 0; __s.S.durata = 1e9
    const muovi = () => { const k = Math.sin((performance.now() - t0) / 1000 * 2 * Math.PI * hz); attore.subito(tipo === 'piega' ? { piega: 50 + A * k } : { spigolo: A * k, angolazione: A * 0.7 * k }); const v = attore.vero(); vero.push([performance.now(), tipo === 'piega' ? v.piegaS : v.gambe]) }
    const id = setInterval(muovi, 33)
    while (performance.now() - t0 < 9000) { await new Promise((r) => requestAnimationFrame(r)); if (__s.S.fase === 'pausa') document.getElementById('riprendi').click(); if (__s.S.m.t !== ultima) { ultima = __s.S.m.t; quando = performance.now() } buco = Math.max(buco, performance.now() - quando); const q = __s.scena.tu.posa; const f = __s.S.fluida; visto.push([performance.now(), tipo === 'piega' ? q.piega : q.spigolo, tipo === 'piega' ? f.piegaPosa ?? (f.piegaS + f.piegaD) / 2 : f.gambe]) }
    clearInterval(id); return { vero, visto, buco: Math.max(buco, visto.reduce((m, q, i) => Math.max(m, i ? q[0] - visto[i - 1][0] : 0), 0)) }
  }, tipo, ampiezza, hz)
  if (buco > 450 && volta < 6) { await dormi(1500); return sfasamento(tipo, ampiezza, hz, volta + 1) } // il PC si è piantato: il giro non vale, si rifà
  const a = (serie, t) => { let i = 1; while (i < serie.length - 1 && serie[i][0] < t) i++; const [t0, v0] = serie[i - 1], [t1, v1] = serie[i]; return t1 - t0 > 120 ? null : v0 + (v1 - v0) * Math.min(1, Math.max(0, (t - t0) / (t1 - t0 || 1))) }
  const righe = []
  for (const k of [2, 1]) {
  let meglio = [-2, 0]
  for (let L = -40; L <= 400; L += 5) {
    const x = [], y = []
    for (const [t, ...u] of visto) { const v = u[k - 1]; if (t < visto[0][0] + 1500) continue; const w = a(vero, t - L); if (w !== null) { x.push(w); y.push(v) } }
    const mx = x.reduce((s, v) => s + v, 0) / x.length, my = y.reduce((s, v) => s + v, 0) / y.length
    let n = 0, dx = 0, dy = 0; for (let i = 0; i < x.length; i++) { n += (x[i] - mx) * (y[i] - my); dx += (x[i] - mx) ** 2; dy += (y[i] - my) ** 2 }
    const c = n / Math.sqrt(dx * dy || 1); if (c > meglio[0]) meglio = [c, L]
  }
  righe.push(`${k === 2 ? 'lettura' : 'sciatore'} ${String(meglio[1]).padStart(4)} ms, somiglianza ${meglio[0].toFixed(3)}`)
  }
  console.log(`${tipo} ±${ampiezza}° a ${hz} Hz`.padEnd(26), righe.join('   '), volta ? `(rifatto ${volta}: PC fermo)` : '')
}
for (const [t, A, hz] of [['piega', 22, 0.7], ['piega', 6, 0.7], ['inclina', 22, 0.6], ['inclina', 8, 0.6]]) await sfasamento(t, A, hz)
await p.evaluate(() => attore.subito({ piega: 45 })); await dormi(1500)
const trema = await p.evaluate(async () => { const v = []; for (let i = 0; i < 90; i++) { await new Promise((r) => setTimeout(r, 33)); v.push(__s.S.fluida.piegaS) } const m = v.reduce((x, y) => x + y) / v.length; return Math.sqrt(v.reduce((x, y) => x + (y - m) ** 2, 0) / v.length) })
console.log('tremolio da fermo (piega, gradi)', trema.toFixed(2), '| lettura ms', await p.evaluate(() => __s.posa.ms.toFixed(0)), 'letture/s', await p.evaluate(() => __s.posa.fps.toFixed(0)), '| quadro ms', await p.evaluate(() => __s.scena.media.toFixed(0)))
console.log('tappe', await p.evaluate(() => JSON.stringify(__s.posa.tappe, (k, v) => typeof v === 'number' ? Math.round(v) : v) + ' via ' + __s.posa.via + ' camera ' + Math.round(__s.posa.camera)))
await b.close()
