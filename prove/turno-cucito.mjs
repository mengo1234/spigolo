// node prove/turno-cucito.mjs   Quanto aspetta ognuno il suo corpo in una piazza piena, da fermi, arrivando con gli sci e passando in auto, coi tempi di cucitura misurati.
import { piuUrgente, inArrivo, LONTANO } from '../src/turno-cucito.js'
let no = 0; const ok = (n, v, x = '') => { console.log(v ? 'ok ' : 'NO ', n, x); if (!v) no++ }
const COSTO = [.514, .031], Q = { d0: 24, d1: 60, vicini: 26, medi: 60 }, DT = 1 / 30 // secondi per un intero e per un medio, in Node sul PC; soglie di Ultra (persone.js)
const era = (coda) => { let m = 0; const u = (q) => q.p.dist * (q.l ? 1 : 2.5); for (let i = 1; i < coda.length; i++) if (u(coda[i]) < u(coda[m])) m = i; return m }
const piazza = () => Array.from({ length: 79 }, (_, i) => { const a = i * 2.39996, r = 1.5 + 13 * Math.sqrt(i / 78); return { corpo: { x: Math.cos(a) * r, z: Math.sin(a) * r }, maglie: [0, 0] } })
/** via(t) dà dove si è; torna quanto tempo ognuno è stato male: entro 25 m senza corpo, entro 5 m senza quello intero (dopo il primo secondo e mezzo da quando ci si è). */
function giro(scegli, via, durata) {
  const G = piazza(), coda = [], g = { gente: G }, nuovo = scegli === piuUrgente; let lavoro = null, corpo25 = 0, medio5 = 0, peggio5 = 0
  for (let t = 0; t < durata; t += DT) {
    const [x, z] = via(t); for (const p of G) p.dist = Math.hypot(p.corpo.x - x, p.corpo.z - z); let n0 = 0, n1 = 0; const chiedi = (p, l) => { if (!p.maglie[l] && !coda.some((q) => q.p === p && q.l === l) && !(lavoro?.p === p && lavoro.l === l)) coda.push({ p, l }) }
    if (nuovo) { g.loc = { x, z }; for (const p of inArrivo(g, t)) for (const l of [1, 0]) chiedi(p, l); for (const p of G) if (p.diPassaggio < Infinity && p.dist < LONTANO) chiedi(p, 1) }
    for (const p of [...G].sort((a, b) => a.dist - b.dist)) { const v = p.dist < Q.d0 && n0 < Q.vicini ? 0 : p.dist < Q.d1 && n1 < Q.medi ? 1 : 2; if (!v) n0++; else if (v === 1) n1++; if (v < 2 && !p.maglie[v]) for (const l of v ? [1] : [1, 0]) chiedi(p, l) }
    if (lavoro && t >= lavoro.fine) { lavoro.p.maglie[lavoro.l] = 1; lavoro = null } else if (!lavoro && coda.length) { const [q] = coda.splice(scegli(coda, t), 1); if (q.p.dist < (q.p.diPassaggio < Infinity ? LONTANO : Q.d1 * 1.4) && !q.p.maglie[q.l]) lavoro = { ...q, fine: t + COSTO[q.l] } }
    if (G.some((p) => p.dist < 25 && !p.maglie[0] && !p.maglie[1])) corpo25 += DT; for (const p of G) { p.a5 = p.dist < 5 ? (p.a5 ?? 0) + DT : 0; if (p.a5 && !p.maglie[0]) { medio5 += DT; peggio5 = Math.max(peggio5, p.a5) } }
  } return { corpo25, medio5, peggio5 }
}
const VIE = { 'da fermi a 12 m': [() => [0, 14], 30], 'con gli sci a 12 m/s, poi fermi a un passo': [(t) => [0, Math.max(9, 220 - 12 * t)], 45], 'in auto a 10 m/s, di fianco': [(t) => [-200 + 10 * t, 16], 32], 'a piedi in mezzo, 1,5 m/s': [(t) => [0, 40 - 1.5 * t], 50] }
for (const [nome, [via, durata]] of Object.entries(VIE)) { const a = giro(era, via, durata), b = giro(piuUrgente, via, durata), s = (r) => `qualcuno senza corpo entro 25 m per ${r.corpo25.toFixed(1)} s; al medio entro 5 m: il peggiore ${r.peggio5.toFixed(1)} s`; console.log(nome + '\n   prima:', s(a), '\n   ora:  ', s(b)); ok(nome + ': corpi prima o uguale', b.corpo25 <= a.corpo25 + .2); ok(nome + ': a 5 m non si aspetta di più', b.peggio5 <= a.peggio5 + .2) }
{ const r = giro(piuUrgente, VIE['con gli sci a 12 m/s, poi fermi a un passo'][0], 40); ok('con gli sci nessuno al medio entro 5 m per più di 2 secondi', r.peggio5 <= 2, r.peggio5.toFixed(1)) }
process.exit(no ? 1 : 0)
