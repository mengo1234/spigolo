// Come si rompono rami e alberi, sul banco e con gli urti veri: una riga per caso, otto momenti.
// PORTA=5410 [CASI=10,30,60,scoppio,frusta] [L=360] node prove/alberi-rotture.mjs uscita.jpg    numero = chilometri all'ora passando addosso a un abete; scoppio: un abete di sette metri abbattuto; frusta: un alberello preso in pieno a trenta
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
const [, , uscita = 'prove/uscite/alberi-rotture.jpg'] = process.argv, casi = (process.env.CASI ?? '10,30,60').split(','), W = +(process.env.L ?? 360), TIPO = +(process.env.TIPO ?? 0)
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 100000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })
const p = await b.newPage(); await p.setViewport({ width: W, height: W }); p.on('pageerror', (e) => console.log('ERR', e.stack?.slice(0, 500))); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log('·', m.text().slice(0, 900)))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/alberi-banco.html?livello=${process.env.LIVELLO ?? 'alta'}`); await p.waitForFunction('window.pronto', { timeout: 60000 })
const u = await p.evaluate(async (casi, W, TIPO) => {
  const { Urti } = await import('/src/urti.js'), P = await import('/src/paesaggio-trame.js'), M = B.M, v = 512; M.altezza = () => 0; M.piste = { vicina: (x, z, q = {}) => { q.margine = -40; return q } }; M.urto = () => null; M.battuto = () => 0; M.paesaggio = { massiPer: new Map(), x0: -v, z0: -v, p: 2, w: v, h: v, pietrisco: new Float32Array(v * v), roc: new Uint8Array(v * v), U: { uRumore: { value: P.tramaRumore() } } }
  const U = new Urti(M), C = B.carico, N = 8, f = Object.assign(document.createElement('canvas'), { width: W * N, height: W * casi.length }), g = f.getContext('2d'), tela = document.getElementById('c'), nota = []; let t = 50; ARIA.uVento.value = 1
  for (const [j, caso] of casi.entries()) {
    const scoppio = caso === 'scoppio', frusta = caso === 'frusta', V = frusta ? 30 / 3.6 : +caso / 3.6, x0 = 20 + j * 40, z0 = -40, h = frusta ? 2 : scoppio ? 7 : 12, z = z0 + (frusta ? 0 : 0.8)
    C.stati.clear(); C.extra.length = 0; pianta(frusta ? [[x0, z0 - 60, 14, 0]] : [[x0, z0, h, TIPO], [x0, z0 - 60, 14, 0]], frusta ? [[x0, z0, h]] : []); const vista = () => scoppio ? guarda(x0 + 3, 1.8, z0 + 12, x0 + 2.4, 2.6, z0, 55) : guarda(x0 + 1.0, 1.7, z0 + 5.0, x0 + 0.6, 1.4, z0, 55); ARIA.uChi.value.w = 0; omino(-1e4, 0, 0); vista()
    const mostra = scoppio ? [0.1, 0.5, 0.9, 1.2, 1.5, 1.8, 2.2, 3.5] : [-0.5, 0.2, 0.8, 1.5].map((d) => (d + 5) / V).concat([0.25, 0.5, 1.0, 3].map((s) => 6.5 / V + s)); let n = 0, d = { x: x0 - 5, z, rotta: Math.PI / 2, v: V, eventi: [] }, fatto = false
    for (let s = 0; n < N; s += 1 / 60) { t += 1 / 60; ARIA.uTempo.value = t; if (scoppio) { if (!fatto) { fatto = true; C.palchi.t = t; C.vampata(x0 - 1.2, z0 + 0.2, 9, 9000) } } else { const a = d.x, c = d.z; d.x += V / 60; C.tocca(d.x, 0, d.z, t); U.sciatore(d, a, c); d.v = V; if (frusta && !fatto && d.x > x0 - 0.3) { fatto = true; const q = C.trova(x0, z0); C.alberello(q, 0.5 * 85 * V * V, 1, 0, V) } }
      U.passo(1 / 60, scoppio ? { x: x0 + 3, z: z0 + 12, v: 0, rotta: 0, eventi: [], fermo: true } : d, null); C.passo(t); if (s >= mostra[n]) { if (!scoppio) omino(d.x, 0, d.z); vista(); g.drawImage(tela, n * W, j * W); n++ } }
    const e = [...C.stati.values()][0]; nota.push(`${caso}: ${JSON.stringify(U.rami.conti)} appesi ${(e?.appesi ?? 0).toString(2)} triangoli ${vista()}`); U.schegge.togli(); U.minuzie.togli() }
  return [f.toDataURL('image/jpeg', 0.9), nota.join('\n')] }, casi, W, TIPO)
writeFileSync(uscita, Buffer.from(u[0].split(',')[1], 'base64')); console.log(u[1]); await b.close()
