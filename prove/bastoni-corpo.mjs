// I bastoncini non devono mai passare dentro chi scia: né gambe, né giacca, né scarponi, né l'altro braccio. Ogni asta è un segmento, dal bordo del pugno al puntale,
// e si contano i triangoli veri della maglia (ossa e pesi, livello medio) che attraversa. Tutte le mosse, le discese intere, otto persone; da fermi ventiquattro.
//   node prove/bastoni-corpo.mjs [vedi]
import { Vector3 } from 'three'
import assert from 'node:assert/strict'
import { sciatore } from './figurante-pista.mjs'
import { arcoPista } from './arco-pista.mjs'
import { Cervello } from '../src/cervello.js'
import { tecnica } from '../src/tecnica.js'
import * as K from '../src/persone-corpo.js'
import { INDICE as I } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
const vedi = process.argv[2] === 'vedi', M = { destra: 0, sinistra: 1, uovo: 2, puntaS: 11, puntaD: 12, plow: 13 , condD: 14, condS: 15, alto: 16, busD: 17, busS: 18, plowD: 19, plowS: 20, frenaD: 21, frenaS: 22 }
const RIGA = K.LARGA * 4, PARTE = (c) => c >= 25 && c < 30 ? 'calzoni' : c >= 30 && c < 35 ? 'scarponi' : c >= 15 && c < 25 || c >= 64 ? 'giacca' : c >= 40 && c < 45 ? 'guanti' : 'altro'
const maglia = (i) => { const s = vesti('sciatore', i), g = K.cuci([{ ...s, riga: 0 }], 1), A = g.attributes, n = A.position.count, x = g.index.array, sm = [I.L_Hand, I.R_Hand], mano = (b, j) => b === sm[j] || Object.entries(I).some(([k, v]) => v === b && k.startsWith((j ? 'R' : 'L') + '_Finger')) || b === (j ? I.R_Forearm : I.L_Forearm)
  const di = new Int8Array(n).fill(-1); for (let v = 0; v < n; v++) { let m = 0; for (let k = 1; k < 4; k++) if (A.pesi4.getComponent(v, k) > A.pesi4.getComponent(v, m)) m = k; const b = A.ossa4.getComponent(v, m); di[v] = mano(b, 0) ? 0 : mano(b, 1) ? 1 : -1 }
  return { A, n, x, di, P: new Float32Array(n * 3) } }
function pelle(m) { const D = K.datiOssa, { A, n, P } = m; for (let v = 0; v < n; v++) { const x = A.position.getX(v), y = A.position.getY(v), z = A.position.getZ(v); let a = 0, b = 0, c = 0, t = 0; for (let k = 0; k < 4; k++) { const w = A.pesi4.getComponent(v, k); if (!w) continue; const o = A.ossa4.getComponent(v, k) * 12; a += w * (D[o] * x + D[o + 1] * y + D[o + 2] * z + D[o + 3]); b += w * (D[o + 4] * x + D[o + 5] * y + D[o + 6] * z + D[o + 7]); c += w * (D[o + 8] * x + D[o + 9] * y + D[o + 10] * z + D[o + 11]); t += w } P[v * 3] = a / t; P[v * 3 + 1] = b / t; P[v * 3 + 2] = c / t } }
/** Quanta asta sta dentro: fra il primo e l'ultimo triangolo attraversato di ogni parte. */
function dentro(m, a, b, j) {
  const { P, x, di } = m, dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.hypot(dx, dy, dz), R = {}
  const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y), z0 = Math.min(a.z, b.z), z1 = Math.max(a.z, b.z)
  for (let t = 0; t < x.length; t += 3) { const i = x[t] * 3, k = x[t + 1] * 3, l = x[t + 2] * 3; if (di[x[t]] === j) continue
    const ax = P[i], ay = P[i + 1], az = P[i + 2]; if (ax < x0 - .1 || ax > x1 + .1 || ay < y0 - .1 || ay > y1 + .1 || az < z0 - .1 || az > z1 + .1) continue
    const e1x = P[k] - ax, e1y = P[k + 1] - ay, e1z = P[k + 2] - az, e2x = P[l] - ax, e2y = P[l + 1] - ay, e2z = P[l + 2] - az, px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, d = e1x * px + e1y * py + e1z * pz; if (Math.abs(d) < 1e-12) continue
    const f = 1 / d, sx = a.x - ax, sy = a.y - ay, sz = a.z - az, u = f * (sx * px + sy * py + sz * pz); if (u < 0 || u > 1) continue; const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (dx * qx + dy * qy + dz * qz); if (v < 0 || u + v > 1) continue
    const s = f * (e2x * qx + e2y * qy + e2z * qz); if (s < 0 || s > 1) continue; const p = PARTE(m.A.chi.getX(x[t])), r = R[p] ??= [9, 0]; r[0] = Math.min(r[0], s * L); r[1] = Math.max(r[1], s * L) }
  return R
}
const a = new Vector3(), b = new Vector3(), giu = new Vector3(), T = {}, segna = (dove, chi, o, m, f) => { pelle(m); for (const j of [0, 1]) { const Q = o.aste.m[j]; a.setFromMatrixPosition(Q); giu.set(0, -1, 0).transformDirection(Q); b.copy(a).addScaledVector(giu, 1.10 * o.k); a.addScaledVector(giu, .07); const su = a.clone().addScaledVector(giu, -.20); for (const [q, w] of [['asta', dentro(m, a, b, j)], ['pomo', dentro(m, a, su, j)]]) for (const p in w) { const c = T[dove + ' ' + q + ' ' + p] ??= { volte: 0, max: 0, chi: '' }, l = w[p][1] - w[p][0]; c.volte++; if (l >= c.max) { c.max = l; c.chi = `${chi} ${j ? 'D' : 'S'} f${f}` } } } T._n = (T._n ?? 0) + 1 }
const CHI = [0, 1, 2, 3, 4, 5, 6, 7]
const testa = new Cervello({ lista: [] }, null)
for (const i of CHI) { const m = maglia(i)
  for (const [nome, salto] of [['afferra', 1], ['esulta', 1], ['sbraccia', 1], ['saluta'], ['indicaS'], ['indicaD'], ['alt'], ['pollice'], ['pugno'], ['sbraccia']]) for (const curva of [-.7, 0, .7]) { const { o, n, vai } = sciatore(i, 2), w = n.maglie[0].morphTargetInfluences, dt = 1 / 30; n.vc = 9; n.tipo = salto ? 'giocoliere' : 'esperto'; n.curva = curva
    for (let f = -30; f < 72; f++) { if (!f) { if (salto) n.salto = { t: 0, su: .9 + .05 * (i % 3), giro: i % 3 - 1, posa: nome }; else testa.fa(n, nome, 1.65) } if (n.gesto && (n.gesto.t += dt) > n.gesto.dura) n.gesto = null; if (n.salto) testa.salta(n, dt); if (nome === 'sbraccia' && !salto) n.sbilancia = f < 0 ? 0 : Math.max(0, 1.1 - f * dt); w[0] = Math.max(0, curva); w[1] = Math.max(0, -curva); w[2] = (n.molla ?? 0) * (1 - Math.abs(curva)); vai(dt); if (f >= 0 && f % 2 === 0) segna((salto ? 'salto ' : 'gesto ') + nome, 'p' + i + ' c' + curva, o, m, f) } }
  for (let w0 = -1; w0 < 28; w0++) { const { o, n, vai } = sciatore(i, 1), giu = w0 >= 3 && w0 <= 8 || w0 >= 23; if (giu) n.giu = 1; const w = n.maglie[0].morphTargetInfluences; for (const u of [.5, 1]) { w.fill(0); if (w0 >= 0) w[w0] = u; for (let k = 0; k < 40; k++) vai(1 / 60); segna((giu ? 'caduta ' : 'mossa ') + w0, 'p' + i + ' u' + u, o, m, 0) } }
  for (const liv of [0, 1, 2]) { const { o, n, vai } = sciatore(i, liv), w = n.maglie[0].morphTargetInfluences, hz = 30, fine = 2 * [10, 4, 2.4][liv] * hz; for (let f = -20; f < fine; f++) { const A = arcoPista(liv, Math.max(0, f / hz)), [c, punta, plow, , altro] = A.mosse; Object.assign(n, A.n); w.fill(0); w[0] = Math.max(0, c); w[1] = Math.max(0, -c); w[11] = Math.max(0, -punta) * tecnica(n).pianta; w[12] = Math.max(0, punta) * tecnica(n).pianta; w[13] = plow; for (const k in altro) if (k in M) w[M[k]] = altro[k]; vai(1 / hz); if (f >= 0 && f % 3 === 0) segna('discesa ' + liv, 'p' + i, o, m, f) } } }
for (let i = 0; i < 24; i++) { const m = maglia(i) // da fermi le mani stanno vicine: più persone, più pesi
  for (let w0 = -1; w0 < 15; w0++) { const { o, n, vai } = sciatore(i, 1), w = n.maglie[0].morphTargetInfluences; Object.assign(n, { forma: 'ferma', stato: 'fermo', vc: 0, v: 0 }); for (const u of [.25, .5, .75, 1]) { w.fill(0); if (w0 >= 0) w[w0] = u; for (let k = 0; k < 40; k++) vai(1 / 60); segna('fermo ' + w0, 'p' + i + ' u' + u, o, m, 0) } } }
const n = T._n; delete T._n; const R = Object.entries(T).sort((x, y) => y[1].max - x[1].max); if (vedi) for (const [k, v] of R) console.log(k.padEnd(30), String(v.volte).padStart(4), (v.max * 100).toFixed(1).padStart(6) + ' cm', v.chi)
console.log(`${n} pose, ${R.length} casi, peggio ${R.length ? (R[0][1].max * 100).toFixed(1) : 0} cm`)
assert.ok(!R.some(([k]) => /calzoni|scarponi/.test(k)), "un bastoncino passa nelle gambe"); assert.ok(R.reduce((a, [, v]) => a + v.volte, 0) === 0, "un bastoncino o il suo pomo tocca chi lo porta")
