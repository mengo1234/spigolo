// Il modello dell'atterraggio e il volo vero su neve diversa. node prove/atterraggi.mjs   (solo conti, pochi secondi)
import { affondoA, cameraA, gambeA, spintaA, tonfo } from '../src/atterraggio.js'
import { DiscesaLibera } from '../src/libero.js'
import { NeveAddosso } from '../src/neve-addosso.js'
const RAD = Math.PI / 180, cm = (x) => `${(x * 100).toFixed(0)} cm`
let male = 0; const attesa = (ok, cosa, dato = '') => { console.log(ok ? 'ok ' : 'NO ', cosa, dato); if (!ok) male++ }
const PISTA = {}, FRESCA = { fresca: 1, fonda: 0.42 }, POCA = { fresca: 0.6, fonda: 0.18 }, T = (o) => tonfo({ caduta: 5, piega: 48, v: 11, ...o })
// ── 1 · le regole
{ const p = T(PISTA), f = T(FRESCA), q = T(POCA)
  attesa(p.fondo < 0.03 && f.fondo > 0.4 && q.fondo > p.fondo * 4 && q.fondo < f.fondo, 'stesso salto: pista, fuori pista, fresca', [p, q, f].map((x) => `${x.neve} ${cm(x.fondo)} ${x.colpo.toFixed(1)} g`).join(' · '))
  attesa(p.colpo > f.colpo * 1.5 && p.secco > 0.35 && f.secco < 0.05, 'sul duro è secco, nella farina no')
  const s = [2, 4, 6, 9].map((caduta) => T({ ...FRESCA, caduta }).fondo); attesa(s.every((v, i) => !i || v > s[i - 1]) && s[1] > 0.33 && s[3] > 0.75 && s[3] < 1.15, 'più cadi forte più vai giù: ginocchio, coscia, vita', s.map(cm).join(' · '))
  attesa(T({ ...FRESCA, pendio: 40 * RAD }).fondo < f.fondo * 0.95, 'sul ripido si affonda meno che sul piano')
  attesa(T({ ...PISTA, piega: 8 }).colpo > p.colpo * 1.9, 'gambe rigide: il colpo raddoppia', `${p.colpo.toFixed(1)} → ${T({ ...PISTA, piega: 8 }).colpo.toFixed(1)} g`)
  attesa(T({ ...FRESCA, attrezzo: 'tavola' }).fondo < f.fondo, 'la tavola affonda meno degli sci', `${cm(T({ ...FRESCA, attrezzo: 'tavola' }).fondo)} contro ${cm(f.fondo)}`)
  attesa(T({ caduta: 0.9 }) === null, 'una gobba non è un atterraggio') }
// ── 2 · chi cade e chi no
for (const [nome, o, cade] of [['pista, salto normale', { caduta: 5 }, 0], ['pista, salto enorme ma gambe pronte', { caduta: 11 }, 0], ['pista, caduta da un tetto', { caduta: 16 }, 1], ['pista, gambe rigide da alto', { caduta: 7.5, piega: 8 }, 1], ['pista, sci di traverso', { storto: 1.3, caduta: 6, piega: 30 }, 0],
  ['fresca, salto normale', { ...FRESCA }, 0], ['fresca, salto enorme', { ...FRESCA, caduta: 10 }, 0], ['fresca, di traverso', { ...FRESCA, storto: 1.3 }, 1], ['fresca, rigidi a tutta velocità', { ...FRESCA, caduta: 9, piega: 5, v: 24 }, 0]]) { const r = T(o).rischio; attesa(cade ? r >= 1 : r < 1, `${nome}: ${cade ? 'si cade' : 'si resta in piedi'}`, `rischio ${r.toFixed(2)}`) }
// ── 3 · il tempo: continuo, giù in fretta e su piano, qualunque fluidità
for (const [nome, o] of [['pista', PISTA], ['fresca', FRESCA]]) { const x = T({ ...o, caduta: 6 }); let salto = 0, max = 0
  for (let t = 0; t < x.dura + 0.5; t += 0.005) { salto = Math.max(salto, Math.abs(affondoA(x, t + 0.005, 0.1 * x.soffice) - affondoA(x, t, 0.1 * x.soffice)), Math.abs(cameraA(x, t + 0.005)[0] - cameraA(x, t)[0]), Math.abs(gambeA(x, t + 0.005) - gambeA(x, t)) / 200); max = Math.max(max, affondoA(x, t)) }
  attesa(salto < 0.04 && Math.abs(max - x.fondo) < 0.01 && affondoA(x, x.dura, 0.1) < 0.101, `${nome}: curva continua`, `giù ${x.giu.toFixed(2)} s, su ${x.su.toFixed(2)} s, passo più grande ${(salto * 1000).toFixed(0)} mm`) }
attesa(T(FRESCA).dura > T(PISTA).dura * 4 && spintaA(T(FRESCA), 0.6) > 0.2 && spintaA(T(PISTA), 0.1) < 0.01, 'dalla farina ci si tira fuori spingendo, in pista no', `${T(FRESCA).dura.toFixed(2)} s contro ${T(PISTA).dura.toFixed(2)} s`)
// ── 4 · il volo vero nella fisica del gioco
const base = { piegaS: 45, piegaD: 45, gambe: 0, busto: 0, angolazione: 0, bustoAvanti: 28, caricoD: 0.5, visto: 1, lato: 0, largo: 1 }
const vola = (attrezzo, fresca, hz, spinta = 3.6, m = {}) => { const k = Math.tan(16 * RAD), M = { altezza: (x, z) => z * k, urto: () => null, gelo: () => 0, min: [-1e6, -1e6], max: [1e6, 1e6], piste: { vicina: (x, z, o) => Object.assign(o, { margine: fresca ? -20 : 5, tx: 0, tz: -1, lat: 0, w: 60 }) } }, d = new DiscesaLibera(M)
  d.metti(0, 0, 0); d.attrezzo = attrezzo; d.guardia = 'regular'; d.cade = true; d.y = 0; d.v = 11; d.vy = -11 * k; const passa = (s, f) => { for (let i = 0; i < s * hz; i++) { d.passo({ ...base, ...m }, 1 / hz); if (f?.()) return } }
  passa(1); d.spinta = spinta; let v0 = 0, min = 99, giu = 0, atterrato = 0, fuori = 0, colpo = 0, t = 0; passa(4, () => { t += 1 / hz; if (d.aria) v0 = d.v; else if (v0) { atterrato ||= t; colpo = Math.max(colpo, d.tonfo?.colpo ?? 0); giu = Math.max(giu, d.affondo); min = Math.min(min, d.v); if (d.affondo > giu * 0.9) fuori = t } })
  return { v0, min, giu, colpo, caduto: !!d.eventi.find((e) => e.tipo === 'caduta'), v: d.v, gia: fuori - atterrato } }
for (const a of ['sci', 'tavola']) { const p = vola(a, false, 60), f = vola(a, true, 60)
  attesa(p.giu < 0.02 && f.giu > 0.3 && !p.caduto && !f.caduto, `${a}: in pista ${cm(p.giu)}, fuori ${cm(f.giu)}`, `${p.colpo.toFixed(1)} g contro ${f.colpo.toFixed(1)} g`)
  attesa(p.min > p.v0 * 0.94 && f.min < f.v0 * 0.85 && f.min > 3, `${a}: in pista non si rallenta, nella farina si riparte piano`, `${(p.v0 * 3.6).toFixed(0)} → ${(p.min * 3.6).toFixed(0)} · ${(f.v0 * 3.6).toFixed(0)} → ${(f.min * 3.6).toFixed(0)} km/h`)
  const q = [120, 30, 20].map((hz) => vola(a, true, hz).giu); attesa(Math.max(...q) - Math.min(...q) < 0.07, `${a}: uguale a 120, 30 e 20 fotogrammi`, q.map(cm).join(' · ')) }
// ── 5 · la neve addosso
{ const scia = (n, s, o) => { for (let i = 0; i < s * 60; i++) n.passo(1 / 60, o); return n }, cade = (n, v, o) => { for (let i = 0; i < 132; i++) n.passo(1 / 60, { v: Math.max(0, v - i * 0.12), ...o, caduto: { t: i / 60, causa: 'busto' }, petto: 0.25, anche: 0.2, testa: 0.6, mani: 0.1, verso: [0, 1], verso2: [0, 1] }); return n }
  const F = { v: 11, fresca: 1, affondo: 0.18 }, P = { v: 11, fresca: 0, affondo: 0 }, f = scia(new NeveAddosso(), 5, F), p = scia(new NeveAddosso(), 5, P), alta = f.alta
  attesa(f.gambe > 0.4 && f.gambe < 0.7 && alta > 0.3 && alta < 0.55 && p.gambe < 0.05 && f.corpo < 0.05, 'in fresca si imbiancano le gambe fino al ginocchio, in pista niente', `${cm(alta)}`)
  const cf = cade(f, 11, F), forte = cade(scia(new NeveAddosso(), 1, { ...P, v: 20 }), 20, P), piano = cade(scia(new NeveAddosso(), 1, { ...P, v: 4 }), 4, P); attesa(cf.busto[2] > forte.busto[2] && forte.busto[2] > piano.busto[2] + 0.1 && cf.busto[2] > cf.busto[3] * 2, 'cadendo: più in fresca che in pista, più forte che piano, dal lato che tocca', [cf, forte, piano].map((n) => n.busto[2].toFixed(2)).join(' · '))
  scia(cf, 25, { ...P, v: 14 }); attesa(cf.corpo < 0.1 && cf.gambe < 0.15, 'e sciando se ne va') }
console.log(male ? `${male} controlli falliti` : 'tutto ok'); process.exit(male ? 1 : 0)
