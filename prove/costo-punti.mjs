// node prove/costo-punti.mjs [da] [quanti]   (server acceso, PORTA): triangoli, disegni e tempo di calcolo agli arrivi degli impianti, punti fissi del mondo aperto. Gli stessi numeri su due rami si confrontano.
import puppeteer from 'puppeteer-core'
const da = +(process.argv[2] ?? 0), quanti = +(process.argv[3] ?? 3)
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 200000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); p.setDefaultTimeout(120000); await p.setViewport({ width: 206, height: 446 }); p.on('pageerror', (e) => console.log('ERR', e.message))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction('document.body.dataset.vivo'); await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti")
const r = await p.evaluate(async (da, quanti) => {
  const S = __s.S, sc = __s.scena, M = sc.ap ?? S.R.mondo, vero = sc.passo.bind(sc), out = [], m = { piega: 45, angolazione: 0, bustoAvanti: 28, giroSpalle: 0, avanti: 0, base: 1, braccia: (await import('/src/sciatore.js')).BRACCIA }; S.fase = 'prova'; S.demo = false; sc.passo = () => {}
for (const n of S.gente?.lista ?? []) { n.vivo = false; n.g.visible = false } if (S.gente) S.gente.semina = () => false
  const I = M.impianti.slice(da, da + quanti), dorme = (ms) => new Promise((f) => setTimeout(f, ms)), med = (l) => l.sort((x, y) => x - y)[l.length >> 1]
  for (const i of I) { S.giro.parti(i); S.d.v = 0; M.prepara?.(S.d.x, S.d.z); S.fluida = S.m = m; const t0 = performance.now(); let k = 0; while (k < 8 || (performance.now() - t0 < 2500 && k < 40)) { vero(0.1, m); k++; await dorme(30) }
    const chi = {}, R = sc.r, dir = R.renderBufferDirect; R.renderBufferDirect = function (c, s, g, mt, o, gr) { let q = o, n = ''; while (q && !n) { n = q.name || q.userData?.nome || ''; q = q.parent } const dr = g.drawRange, tot = g.index?.count ?? g.attributes.position?.count ?? 0, k = Math.min(tot - dr.start, dr.count, gr?.count ?? 1e12) / 3 * (o.isInstancedMesh ? o.count : g.isInstancedBufferGeometry ? Math.min(g.instanceCount, 1e6) : 1), e = `${n || '?'}|${mt.name || mt.type}|${g.name || Object.keys(g.attributes).length + 'a' + tot}`; chi[e] = (chi[e] ?? 0) + k; return dir.apply(this, arguments) }; vero(1 / 30, m); R.renderBufferDirect = dir
    const T = [], C = [], D = []; for (let n = 0; n < 5; n++) { const q = performance.now(); vero(1 / 30, m); T.push(performance.now() - q); C.push(sc.r.info.render.calls); D.push(sc.r.info.render.triangles); await dorme(4) } out.push([i.nome, med(D), med(C), +med(T).toFixed(1), Object.entries(chi).sort((x, y) => y[1] - x[1]).slice(0, 90)]) }
  return out
}, da, quanti)
const somma = (k) => r.reduce((s, q) => s + q[k], 0) / r.length; for (const [n, t, c, ms] of r) console.log(`${n.padEnd(28)} ${String(t).padStart(9)} triangoli ${String(c).padStart(5)} disegni ${String(ms).padStart(6)} ms`); console.log(`${'media'.padEnd(28)} ${String(Math.round(somma(1))).padStart(9)} triangoli ${String(Math.round(somma(2))).padStart(5)} disegni ${somma(3).toFixed(1).padStart(6)} ms`)
if (process.env.CHI) for (const [n, , , , q] of r) console.log(n + '\n' + q.map(([e, k]) => `   ${String(Math.round(k)).padStart(8)} ${e}`).join('\n'))
await b.close()
