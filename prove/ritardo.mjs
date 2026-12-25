// node prove/ritardo.mjs (server acceso): quanto passa fra il gesto dell'attore e quello che si vede, e quanto trema da fermo.
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 2 })
p.on('pageerror', (e) => console.log('ERR', e.message))
const dormi = (ms) => new Promise((r) => setTimeout(r, ms))
await p.goto('http://127.0.0.1:5410/'); await p.waitForFunction("document.body.dataset.schermo==='casa'", { timeout: 40000 })
await p.addScriptTag({ type: 'module', url: '/prove/attore.js' }); await p.waitForFunction('window.attore')
await p.evaluate(() => attore.posa(attore.POSE.dritto)); p.evaluate(() => __s.avvia(__s.GARE.find((l) => l.id === 'parco')))
await p.waitForFunction("__s.S?.passo === 'sci'", { timeout: 60000 }); await p.evaluate(() => attore.posa({}))
await p.waitForFunction("__s.S?.fase === 'scia'", { timeout: 40000 }); await dormi(2000)
// L'attore si muove di continuo: il ritardo è lo sfasamento che fa combaciare meglio quello che fa con quello che si vede.
async function sfasamento(tipo, ampiezza, hz) {
  const { vero, visto } = await p.evaluate(async (tipo, A, hz) => {
    const vero = [], visto = [], t0 = performance.now()
    const muovi = () => { const k = Math.sin((performance.now() - t0) / 1000 * 2 * Math.PI * hz); attore.subito(tipo === 'piega' ? { piega: 50 + A * k } : { spigolo: A * k, angolazione: A * 0.7 * k }); const v = attore.vero(); vero.push([performance.now(), tipo === 'piega' ? v.piegaS : v.gambe]) }
    const id = setInterval(muovi, 33)
    while (performance.now() - t0 < 9000) { await new Promise((r) => requestAnimationFrame(r)); const q = __s.scena.tu.posa; visto.push([performance.now(), tipo === 'piega' ? q.piega : q.spigolo]) }
    clearInterval(id); return { vero, visto }
  }, tipo, ampiezza, hz)
  const a = (serie, t) => { let i = 1; while (i < serie.length - 1 && serie[i][0] < t) i++; const [t0, v0] = serie[i - 1], [t1, v1] = serie[i]; return t1 - t0 > 120 ? null : v0 + (v1 - v0) * Math.min(1, Math.max(0, (t - t0) / (t1 - t0 || 1))) }
  let meglio = [-2, 0]
  for (let L = -40; L <= 400; L += 5) {
    const x = [], y = []
    for (const [t, v] of visto) { if (t < visto[0][0] + 1500) continue; const w = a(vero, t - L); if (w !== null) { x.push(w); y.push(v) } }
    const mx = x.reduce((s, v) => s + v, 0) / x.length, my = y.reduce((s, v) => s + v, 0) / y.length
    let n = 0, dx = 0, dy = 0; for (let i = 0; i < x.length; i++) { n += (x[i] - mx) * (y[i] - my); dx += (x[i] - mx) ** 2; dy += (y[i] - my) ** 2 }
    const c = n / Math.sqrt(dx * dy || 1); if (c > meglio[0]) meglio = [c, L]
  }
  console.log(`${tipo} ±${ampiezza}° a ${hz} Hz`.padEnd(30), 'ritardo', meglio[1], 'ms   somiglianza', meglio[0].toFixed(3))
}
for (const [t, A, hz] of [['piega', 22, 0.7], ['piega', 6, 0.7], ['inclina', 22, 0.6], ['inclina', 8, 0.6]]) await sfasamento(t, A, hz)
await p.evaluate(() => attore.subito({ piega: 45 })); await dormi(1500)
const trema = await p.evaluate(async () => { const v = []; for (let i = 0; i < 90; i++) { await new Promise((r) => setTimeout(r, 33)); v.push(__s.S.fluida.piegaS) } const m = v.reduce((x, y) => x + y) / v.length; return Math.sqrt(v.reduce((x, y) => x + (y - m) ** 2, 0) / v.length) })
console.log('tremolio da fermo (piega, gradi)', trema.toFixed(2), '| lettura ms', await p.evaluate(() => __s.posa.ms.toFixed(0)), 'letture/s', await p.evaluate(() => __s.posa.fps.toFixed(0)), '| quadro ms', await p.evaluate(() => __s.scena.media.toFixed(0)))
await b.close()
