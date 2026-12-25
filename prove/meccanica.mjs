// node prove/meccanica.mjs (server acceso, PORTA=5410): fune, morse, gomme e veicoli di ogni impianto vanno insieme, e la gente non attraversa le colonne? Confronta quello che dicono gli shader (fasi, passo) con dove stanno davvero i veicoli.
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 400000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
const p = await b.newPage(); await p.setViewport({ width: 480, height: 320 }); p.setDefaultTimeout(200000); p.on('pageerror', (e) => console.log('ERR', e.message))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'")
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'"); await new Promise((r) => setTimeout(r, 3000))
const R = await p.evaluate(async () => { const { teso } = await import('/src/funi.js'); return __s.scena.ap.impianti.map((i) => {
  const K = i.corsa, h = i.passoMorse, out = { nome: i.nome, morse: 0, fuori: 0, tesa: 0, su: 0, gomme: 0, salto: 0, veicoli: K.n, passo: +h.toFixed(1) }
  for (const T of [0, 13.7, 777.3, 5012.9]) { i.corda = K.v * T; for (let k = 0; k < K.n; k++) {
    const t = T + k * K.ogni, [d] = K.dove(t), sale = d < K.lungo, giu = !sale && d > K.lungo + K.semi && d < 2 * K.lungo + K.semi; if (!sale && !giu) continue
    const s = sale ? K.da + d : K.a - (d - K.lungo - K.semi), dopo = K.dove(t + 0.001)[0], v = (dopo - d) / 0.001; if (v > 0) out.gomme = Math.max(out.gomme, Math.abs(v - K.passo(s)))
    if (Math.min(s, i.L - s) < K.rampa + 0.5) continue
    const q = (((sale ? s - i.fasi[0] - i.corda : s - i.fasi[1] + i.corda) % h) + h) % h; out.morse++; out.fuori = Math.max(out.fuori, Math.min(q, h - q)); out.tesa = Math.max(out.tesa, Math.abs(teso(i, s, sale ? 1 : -1)))
  } }
  for (let s = 14; s < i.L - 14; s += 0.5) { const a = teso(i, s, 1), c = teso(i, s + 0.5, 1); out.su = Math.max(out.su, a); out.salto = Math.max(out.salto, Math.abs(a - c)) }
  return out }) })
// chi sale e scende dalle cabine non deve passare dentro colonne e steccati
const G = await p.evaluate(async () => { const A = __s.scena.ap, out = []; for (const i of A.impianti.filter((k) => k.tipo === 'cabinovia')) { A.prepara(i.valle[0], i.valle[1])
  for (const q of i.stazioni) { const muri = (q.S.userData.muri ?? []).filter((m) => m.chiuso); let dentro = 0, tot = 0; q.S.updateMatrixWorld(true); const inv = q.S.matrixWorld.clone().invert()
    for (let t = 0; t < 60; t += 0.25) { i.vivi?.muovi(q.x, q.z, 40 + t, 40 + t); for (const o of i.vivi?.piedi ?? []) if (o.visible) { const l = o.position.clone().applyMatrix4(inv); tot++; if (muri.some((m) => { const X = m.p.map((k) => k[0]), Z = m.p.map((k) => k[1]); return l.x > Math.min(...X) - 0.2 && l.x < Math.max(...X) + 0.2 && l.z > Math.min(...Z) - 0.2 && l.z < Math.max(...Z) + 0.2 })) dentro++ } }
    out.push({ nome: i.nome, stazione: i.stazioni.indexOf(q) ? 'monte' : 'valle', visti: tot, dentro }) } } return out })
let male = 0; for (const g of G) { const ok = g.dentro === 0 && g.visti > 0; if (!ok) male++; console.log(ok ? 'OK  ' : 'MALE', 'gente in stazione', JSON.stringify(g)) }
for (const r of R) { const ok = r.fuori < 0.002 && r.tesa < 0.002 && r.gomme < 0.02 && r.su < 0.8 && r.salto < 0.06; if (!ok) male++; for (const k of ['fuori', 'tesa', 'su', 'gomme', 'salto']) r[k] = +r[k].toFixed(4); console.log(ok ? 'OK  ' : 'MALE', JSON.stringify(r)) }
console.log(male ? `${male} cose fuori posto` : 'Fune, morse, gomme e veicoli vanno insieme su tutti gli impianti'); await b.close(); process.exitCode = male ? 1 : 0
