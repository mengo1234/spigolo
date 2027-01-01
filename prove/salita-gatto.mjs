// Salire sul gatto e sulla motoslitta a tavolino: niente scatti, piedi e mani che non scivolano, avanti e indietro uguali.  node prove/salita-gatto.mjs
import * as Gatto from '../src/salita-gatto.js'
import * as Slitta from '../src/salita-slitta.js'
import { spalla } from '../src/furto-auto.js'
let male = 0; const prova = (nome, ok, n = '') => { console.log(ok ? '  sì ' : '  NO ', nome, n); if (!ok) male++ }, d = (a, b) => Math.hypot(...a.map((v, k) => v - b[k])), HZ = 120, { avanza, posto, tempi, viaggio } = Gatto
for (const [nome, da, terra, sci, K = Gatto] of [['accanto', [2.9, 0.2, -90], () => 0, true], ['da 4 m', [5.5, 2.5, -120], (o) => (o - 2.5) * 0.08, false], ['da dietro', [0.3, -4.6, 0], () => 0.2, true], ['dall’altra parte', [-3.2, -1, 90], () => -0.2, false],
  ['slitta: accanto', [1.5, 0.3, -90], () => 0, true, Slitta], ['slitta: da 4 m', [4, 2, -120], (o) => (o - 1) * 0.08, false, Slitta], ['slitta: dall’altra parte', [-1.6, -0.4, 90], () => -0.15, true, Slitta], ['slitta: neve alta', [1.5, 0.3, -60], () => 0.3, false, Slitta]]) {
  const { scena, tempi, viaggio, liscia } = K, slitta = K === Slitta, V = viaggio(da, terra, 0.3); V.sci = sci; let gamba = 9; const T = V.T = tempi(V), t0 = performance.now(); let bocconi = 0; for (const _ of liscia(V)) bocconi++; console.log(`   conti: ${(performance.now() - t0).toFixed(0)} ms in ${bocconi} bocconi`); const M = { passo: [0, 0], mano: [0, 0], scatto: [0, 0], scivola: 0, tira: 0, gira: [0, 0] }, fase = (t) => Object.entries(T).find(([, v]) => t <= v + 1e-6)?.[0]; let P = null, Q = null, testa = 0
  for (let t = 0; t <= T.tutto; t += 1 / HZ) { const b = scena(t, V)
    if (b.p.concat(...b.mani.map((m) => m.p), ...b.piedi.map((f) => f.p)).some((v) => !Number.isFinite(v))) { prova(nome + ': numeri buoni', false, t); break }
    if (P) { const v = d(b.p, P.p) * HZ; if (v > M.passo[0]) M.passo = [v, fase(t)]; if (Q) { const a = Math.hypot(...b.p.map((x, k) => x - 2 * P.p[k] + Q.p[k])) * HZ * HZ; if (a > M.scatto[0]) M.scatto = [a, fase(t)] } const g = Math.abs(b.psi - P.psi) * HZ; if (g > M.gira[0]) M.gira = [g, fase(t)]
      for (const i of [0, 1]) { const m = d(b.mani[i].p, P.mani[i].p) * HZ; if (m > M.mano[0]) M.mano = [m, fase(t)]; if (b.piedi[i].giu && P.piedi[i].giu) M.scivola = Math.max(M.scivola, d(b.piedi[i].p, P.piedi[i].p)) } }
    for (const i of [0, 1]) if (b.mani[i].k === 1) M.tira = Math.max(M.tira, d(b.mani[i].p, spalla(b, b.B, i)))
    if (b.p[0] < 0.85) testa = Math.max(testa, b.p[1] + b.B.su[1] * 0.80)
    if (slitta) for (const f of b.piedi) if (t > T.pedana - 0.1 && !f.giu && Math.abs(f.p[0]) < 0.14) gamba = Math.min(gamba, f.p[1])
    Q = P; P = b }
  const s = ([v, f]) => v.toFixed(1) + ' ' + f
  prova(`${nome}: il bacino va al massimo a 2,5 m/s`, M.passo[0] < 2.5, s(M.passo)); prova(`${nome}: senza strappi`, M.scatto[0] < 40, s(M.scatto)); prova(`${nome}: le mani sotto i 3,6 m/s`, M.mano[0] < 3.7, s(M.mano)); prova(`${nome}: i piedi a terra non scivolano`, M.scivola < 1e-6, M.scivola.toFixed(4)); prova(`${nome}: chi tiene ci arriva`, M.tira < 0.64, M.tira.toFixed(2)); prova(`${nome}: non si gira di scatto`, M.gira[0] < 330, s(M.gira)); prova(`${nome}: la testa sotto il tetto`, slitta || testa < 2.70, testa.toFixed(2)); if (slitta) prova(`${nome}: la gamba passa sopra la sella`, gamba > 0.84, gamba.toFixed(2)); prova(`${nome}: dura il giusto`, T.tutto - T.cammina < (slitta ? 4 : 9.2), T.tutto.toFixed(1) + ' s')
}
{ const V = viaggio([3, 0, -90]), T = tempi(V), s = { t: 0, v: 0, verso: 1 }; for (let i = 0; i < 300; i++) avanza(s, 1 / 60, T); const a = s.t; let salto = 0, v = s.v; s.verso = -1; for (let i = 0; i < 2000 && !s.esito; i++) { avanza(s, 1 / 60, T); salto = Math.max(salto, Math.abs(s.v - v)); v = s.v } prova('ci si ripensa a metà e si torna giù', a > 3 && s.esito === 'fuori' && salto < 0.1, s.esito) }
prova('un muro accanto: di lì no', posto((o) => o < 2.4, () => 0) === 0); prova('la neve alta accanto: di lì no', posto(() => true, () => 0.9) === 0); prova('libero: sì', posto(() => true, () => 0.1) > 0); prova('slitta: il muro no, libero sì', Slitta.posto((o) => o < 1, () => 0) === 0 && Slitta.posto(() => true, () => 0) > 0)
console.log(male ? `${male} cose non vanno.` : 'La salita va.'); process.exit(male ? 1 : 0)
