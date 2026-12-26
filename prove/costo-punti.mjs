// node prove/costo-punti.mjs   (server acceso, PORTA): triangoli, disegni e tempo di calcolo in nove punti fissi del mondo aperto. Gli stessi numeri su due rami si confrontano.
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 200000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); p.setDefaultTimeout(120000); await p.setViewport({ width: 206, height: 446 }); p.on('pageerror', (e) => console.log('ERR', e.message))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction('document.body.dataset.vivo'); await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti")
const r = await p.evaluate(async () => {
  const S = __s.S, sc = __s.scena, M = sc.ap ?? S.R.mondo, vero = sc.passo.bind(sc), out = [], m = { piega: 45, angolazione: 0, bustoAvanti: 28, giroSpalle: 0, avanti: 0, base: 1 }; S.fase = 'prova'; S.demo = false; sc.passo = () => {}
for (const n of S.gente?.lista ?? []) { n.vivo = false; n.g.visible = false } if (S.gente) S.gente.semina = () => false
  const I = M.impianti.filter((_, i) => i % Math.ceil(M.impianti.length / 9) === 0), dorme = (ms) => new Promise((f) => setTimeout(f, ms)), med = (l) => l.sort((x, y) => x - y)[l.length >> 1]
  for (const i of I) { S.giro.parti(i); S.d.v = 0; M.prepara?.(S.d.x, S.d.z); S.fluida = S.m = m; const t0 = performance.now(); let k = 0; while (k < 14 || (performance.now() - t0 < 2600 && k < 60)) { vero(1 / 30, m); k++; await dorme(8) }
    const T = [], C = [], D = []; for (let n = 0; n < 9; n++) { const q = performance.now(); vero(1 / 30, m); T.push(performance.now() - q); C.push(sc.r.info.render.calls); D.push(sc.r.info.render.triangles); await dorme(4) } out.push([i.nome, med(D), med(C), +med(T).toFixed(1)]) }
  return out
})
const somma = (k) => r.reduce((s, q) => s + q[k], 0) / r.length; for (const [n, t, c, ms] of r) console.log(`${n.padEnd(28)} ${String(t).padStart(9)} triangoli ${String(c).padStart(5)} disegni ${String(ms).padStart(6)} ms`); console.log(`${'media'.padEnd(28)} ${String(Math.round(somma(1))).padStart(9)} triangoli ${String(Math.round(somma(2))).padStart(5)} disegni ${somma(3).toFixed(1).padStart(6)} ms`)
await b.close()
