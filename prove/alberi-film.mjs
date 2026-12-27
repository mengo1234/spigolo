// Uno che passa fra i rami, il vento o un ramo che si spezza: strisce di momenti dal banco, una riga per caso.
// PORTA=5410 [CASI=0:30,4:30,5:30,vento:0] [L=360] node prove/alberi-film.mjs uscita.jpg    caso = specie:chilometri all'ora (5 = alberello) oppure vento:specie. Accanto a chi passa c'è una sagoma: serve a vedere se i rami gli stanno davanti o lo attraversano.
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
const [, , uscita = 'prove/uscite/alberi-film.jpg'] = process.argv, casi = (process.env.CASI ?? '0:30,4:30,5:30').split(','), W = +(process.env.L ?? 360), DOVE = +(process.env.DOVE ?? 1.5)
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 100000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })
const p = await b.newPage(); await p.setViewport({ width: W, height: W }); p.on('pageerror', (e) => console.log('ERR', e.stack?.slice(0, 500))); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log('·', m.text().slice(0, 900)))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/alberi-banco.html?livello=${process.env.LIVELLO ?? 'alta'}`); await p.waitForFunction('window.pronto', { timeout: 60000 })
const u = await p.evaluate(async (casi, W, DOVE) => {
  const N = 8, f = Object.assign(document.createElement('canvas'), { width: W * N, height: W * casi.length }), g = f.getContext('2d'), tela = document.getElementById('c'), nota = [], C = B.carico
  let t = 50; ARIA.uVento.value = 1
  for (const [j, caso] of casi.entries()) {
    const [chi, q] = caso.split(':'), vento = chi === 'vento', tipo = vento ? +q : +chi, V = vento ? 0 : q / 3.6, x0 = 20 + j * 40, z0 = -40, piccolo = tipo === 5, h = piccolo ? 2.2 : tipo === 4 ? 9 : 12, z = z0 + (piccolo ? 0.35 : DOVE)
    pianta(piccolo ? [[x0, z0 - 60, 14, 0]] : [[x0, z0, h, tipo], [x0, z0 - 60, 14, 0]], piccolo ? [[x0, z0, h]] : [])
    const vista = () => guarda(x0 + 1.4, 1.7, z0 + (vento ? 9 : piccolo ? 3.6 : 5.6), x0 + 0.2, vento ? 4.4 : piccolo ? 0.9 : 1.6, z0, vento ? 58 : 55); ARIA.uChi.value.w = 0; omino(-1e4, 0, 0); vista()
    const mostra = vento ? [0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1, 2.4] : [-0.9, -0.2, 0.4, 1.0, 1.8].map((d) => (d + 5) / V).concat([0.45, 0.9, 1.6].map((s) => 6.8 / V + s)); let n = 0, massimo = 0
    for (let s = 0; n < N; s += 1 / 60) { t += 1 / 60; const x = x0 - 5 + V * s; ARIA.uTempo.value = t; if (!vento) C.tocca(x, 0, z, t); C.passo(t); for (const P of C.palchi.posti) if (P) for (const r of P.rami) massimo = Math.max(massimo, Math.abs(r.g)); if (s >= mostra[n]) { if (!vento) omino(x, 0, z); vista(); g.drawImage(tela, n * W, j * W); n++ } }
    nota.push(`${caso}: girato al massimo ${(massimo * 57.3).toFixed(0)}°, posti ${C.palchi.posti.filter(Boolean).length}`) }
  return [f.toDataURL('image/jpeg', 0.9), nota.join(' · ')] }, casi, W, DOVE)
writeFileSync(uscita, Buffer.from(u[0].split(',')[1], 'base64')); console.log(u[1]); await b.close()
