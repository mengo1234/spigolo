// Il piatto servito visto da vicino: porcellana con l'orlo e il filetto, würstel arrostito coi tagli, crauti a fili, senape. Misure in metri, base a y = 0.
// Geometrie senza indice con position, normal, color: le stesse che escono da `tinta` in persone-cose.js, così si fondono con il resto.
import * as THREE from 'three'
import { caso } from './disegni-misure.js'
const C = new THREE.Color(), GIRO = 2 * Math.PI, A = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3()
const lin = (hex) => C.set(hex).toArray()
/** Da una griglia P(i, j) = [x, y, z] e un colore c(i, j) a una maglia liscia; `volta` la gira. */
function pelle(ni, nj, P, col, volta = false) {
  const p = [], c = [], ix = []; for (let j = 0; j <= nj; j++) for (let i = 0; i <= ni; i++) { p.push(...P(i, j)); c.push(...col(i, j)) }
  for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) { const a = j * (ni + 1) + i, b = a + 1, d = a + ni + 1, e = d + 1; ix.push(...(volta ? [a, d, b, b, d, e] : [a, b, d, b, e, d])) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals()
  const n = g.attributes.normal; for (let j = 0; j <= nj; j++) { const a = j * (ni + 1), b = a + ni, q = g.attributes.position; if (A.fromBufferAttribute(q, a).distanceTo(B.fromBufferAttribute(q, b)) < 1e-6) { N.fromBufferAttribute(n, a).add(B.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, N.x, N.y, N.z); n.setXYZ(b, N.x, N.y, N.z) } } // la cucitura del giro non si deve vedere
  return g.toNonIndexed()
}
/** Il piatto: piede, conca, tesa, orlo tondo col filetto verde. Stesse misure di prima: raggio 134 mm, alto 20. */
export function porcellana(lati = 56) {
  const K = [[0.062, 0], [0.066, 0.0004], [0.085, 0.0012], [0.110, 0.0085], [0.1305, 0.0158], [0.1338, 0.0176], [0.1342, 0.0190], [0.1330, 0.0201], [0.1305, 0.0199], [0.1285, 0.0193], [0.1262, 0.0186], [0.1050, 0.0118], [0.0930, 0.0088], [0.0860, 0.0066], [0.0780, 0.0058], [0.0400, 0.0056], [0, 0.0056]]
  const bianco = lin('#f1eee6'), ombra = lin('#d9d5cb'), filo = lin('#2f6a4c')
  return pelle(lati, K.length - 1, (i, j) => { const a = i / lati * GIRO; return [Math.sin(a) * K[j][0], K[j][1], Math.cos(a) * K[j][0]] }, (i, j) => (j === 8 || j === 9 ? filo : j < 4 || j === 13 ? ombra : bianco))
}
/** Il würstel lungo x, un po' curvo: capi legati, tre tagli aperti dalla piastra, più scuro di sopra. */
export function wurstel(n = 34, lati = 12) {
  const base = lin('#8f3d1c'), bruno = lin('#4a1a0c'), dentro = lin('#d99a6c'), L = 0.0625
  const prof = (t) => { const e = Math.min(t, 1 - t) * 2; return Math.max(0.05, Math.min(1, 0.30 + 1.9 * Math.sqrt(e))) * (e < 0.03 ? 0.55 : 1) }, taglio = (t, a) => { const s = Math.sin(a); return s < 0.25 ? 0 : Math.max(...[0.28, 0.5, 0.72].map((q) => Math.max(0, 1 - Math.abs(t - q - 0.035 * Math.cos(a)) / 0.024))) }
  return pelle(lati, n, (i, j) => { const a = i / lati * GIRO, t = j / n, x = (t * 2 - 1) * L, r = 0.0131 * prof(t) * (1 - 0.30 * taglio(t, a)) * (j % n ? 1 : 0.02), z = -0.010 * (1 - (x / L) ** 2) + 0.004; return [x, Math.sin(a) * r, z + Math.cos(a) * r] },
    (i, j) => { const a = i / lati * GIRO, t = j / n, k = taglio(t, a), su = Math.max(0, Math.sin(a)) * (0.35 + 0.5 * caso(j * 1.7 + (i % lati) * 0.9)), v = base.map((q, w) => q + (bruno[w] - q) * su); return v.map((q, w) => q + (dentro[w] - q) * Math.min(1, k * 1.3)) })
}
/** I crauti: un mucchietto di fili lucidi e trasparenti, ognuno col suo giallo. */
export function crauti(quanti = 64) {
  const l = [], toni = ['#d8cf8e', '#c9bf74', '#e4dca6', '#b9b266'].map(lin); { const c = lin('#b3a95f'); l.push(pelle(12, 4, (i, j) => { const a = i / 12 * GIRO, r = [0.034, 0.031, 0.022, 0.011, 0][j] * (1 + 0.12 * Math.sin(a * 3 + 1)); return [Math.sin(a) * r, [0, 0.006, 0.0125, 0.016, 0.017][j], Math.cos(a) * r * 0.8] }, () => c)) }
  for (let k = 0; k < quanti; k++) { const s = k * 2.7 + 1, a = caso(s) * GIRO, d = 0.034 * Math.sqrt(caso(s * 2)), cx = Math.sin(a) * d, cz = Math.cos(a) * d * 0.8, y = 0.018 - 0.013 * (d / 0.034) ** 2, g = caso(s * 3) * GIRO, lung = 0.018 + 0.014 * caso(s * 4), piega = (caso(s * 5) - 0.5) * 4.4, c = toni[k % 4], m = 6, P = (t) => { const u = t - 0.5, b = g + piega * u; return [cx + Math.cos(b) * lung * u * 1.6, y + 0.004 * Math.sin(t * Math.PI) - 0.0065 * Math.abs(u) + 0.0015, cz + Math.sin(b) * lung * u * 1.6] }
    l.push(pelle(4, m, (i, j) => { const t = j / m, p = P(t), q = P(Math.min(1, t + 0.05)), r = P(Math.max(0, t - 0.05)), dx = q[0] - r[0], dz = q[2] - r[2], v = Math.hypot(dx, dz) || 1, w = i / 4 * GIRO, larg = 0.0016 * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(0.9, Math.max(0.1, t)))) * 1.35; return [p[0] - dz / v * Math.cos(w) * larg, p[1] + Math.sin(w) * larg * 0.6, p[2] + dx / v * Math.cos(w) * larg] }, () => c)) }
  return l
}
/** Il ricciolo di senape accanto al würstel. */
export const senape = () => { const c = lin('#d2960f'), n = 26; return pelle(7, n, (i, j) => { const t = j / n, a = t * 9, R = 0.0125 * (1 - t * 0.8), w = i / 7 * GIRO, r = 0.0042 * (j === 0 || j === n ? 0.05 : 1 - 0.45 * t); return [Math.sin(a) * (R + Math.cos(w) * r), 0.003 + 0.007 * t + Math.sin(w) * r, Math.cos(a) * (R + Math.cos(w) * r)] }, () => c) }
