// Dalla tela simulata alla maglia fine del gioco. Ogni vertice della giacca (anche tasche, lampo, polsini) è agganciato una volta alla tela a riposo;
// poi per ogni forma simulata si ricava di quanto spostarlo PRIMA delle ossa: d. Nel gioco: ossa(riposo + d). Così la forma segue lo scheletro.
import * as T from 'three'
import { giacca } from './cuci.mjs'
import { scala, snodi, tu, zainoVicino } from './scena.mjs'
import { cercatore } from './maglia.mjs'
const g = tu.atleta.maglia.geometry, A = g.attributes, NV = A.position.count, li = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const normali = (P, F, n) => { const N = new Float64Array(n * 3); for (const [a, b, c] of F) { const u = [0, 1, 2].map((k) => P[b * 3 + k] - P[a * 3 + k]), t = [0, 1, 2].map((k) => P[c * 3 + k] - P[a * 3 + k]), m = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]]; for (const v of [a, b, c]) for (let k = 0; k < 3; k++) N[v * 3 + k] += m[k] } for (let i = 0; i < n; i++) { const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; for (let k = 0; k < 3; k++) N[i * 3 + k] /= l } return N }
export class Sarta {
  constructor(lato) {
    const G = this.G = giacca(lato), t = G.tela, lis = Float64Array.from(G.liscia), NF = normali(t.pos, t.F, t.pos.length / 3); this.Nr = normali(G.pos, G.F, G.n); this.v = []; const suTela = cercatore(G.pos, G.F), suVera = cercatore(t.pos, t.F)
    this.pezza = new Uint8Array(NV); this.a = new Map()
    for (let i = 0; i < NV; i++) {
      const w = A.disegno.getW(i); if (w < .5 || w > 1.5) continue; const p = [A.position.getX(i), A.position.getY(i), A.position.getZ(i)]; let q
      if (t.chi[i] >= 0) q = [0, 1, 2].map((k) => lis[t.chi[i] * 3 + k]); else { // una pezza cucita: sta sopra la giacca vera di tot millimetri, e altrettanti sulla liscia
        this.pezza[i] = 1; const h = suVera(...p), f = t.F[h.f], b = [h.u, h.v, h.w], m = (Z) => [0, 1, 2].map((k) => f.reduce((s, v, j) => s + Z[v * 3 + k] * b[j], 0)), n = m(NF), s = m(t.pos), al = (p[0] - s[0]) * n[0] + (p[1] - s[1]) * n[1] + (p[2] - s[2]) * n[2], l = m(lis); q = l.map((x, k) => x + n[k] * Math.max(.0012, Math.min(.02, al))) }
      const h = suTela(...q); if (!h) continue; const f = G.F[h.f], c = this.punto(G.pos, this.Nr, f, h), R = this.terna(G.pos, this.Nr, f, h), r = q.map((x, k) => x - c[k]); const vz = zainoVicino(...p); this.v.push({ i, q, sotto: 1 - li(.012, .028, vz), f, h, r: R.map((e) => e[0] * r[0] + e[1] * r[1] + e[2] * r[2]), R })
    }
    console.log('vertici vestiti', this.v.length, 'scarto dalla tela mm: metà', (this.v.map((q) => Math.hypot(...q.r)).sort((a, b) => a - b)[this.v.length >> 1] * 1000).toFixed(2), 'max', (Math.max(...this.v.map((q) => Math.hypot(...q.r))) * 1000).toFixed(1))
    const id = new Map(); this.sal = new Int32Array(NV); for (let i = 0; i < NV; i++) { const k = [A.position.getX(i), A.position.getY(i), A.position.getZ(i)].map((x) => Math.round(x * 2e4)).join() + (this.pezza[i] ? 'p' + i : ''); if (!id.has(k)) id.set(k, i); this.sal[i] = id.get(k) }
    this.X = []; const X = g.index.array, mia = new Uint8Array(NV); for (const q of this.v) mia[q.i] = 1; for (let k = 0; k < X.length; k += 3) if (mia[X[k]] && mia[X[k + 1]] && mia[X[k + 2]] && !this.pezza[X[k]]) this.X.push([this.sal[X[k]], this.sal[X[k + 1]], this.sal[X[k + 2]]])
  }
  /** Il punto sulla superficie curva della tela (tassellazione di Phong). */
  punto(P, N, f, h) { const b = [h.u, h.v, h.w], c = [0, 1, 2].map((k) => f.reduce((s, v, j) => s + P[v * 3 + k] * b[j], 0)), o = [0, 0, 0]; f.forEach((v, j) => { const d = [0, 1, 2].reduce((s, k) => s + (c[k] - P[v * 3 + k]) * N[v * 3 + k], 0); for (let k = 0; k < 3; k++) o[k] += b[j] * (c[k] - d * N[v * 3 + k]) }); return c.map((x, k) => x + (o[k] - x) * .7) }
  terna(P, N, f, h) { const b = [h.u, h.v, h.w], n = new T.Vector3(...[0, 1, 2].map((k) => f.reduce((s, v, j) => s + N[v * 3 + k] * b[j], 0))).normalize(), e = new T.Vector3(...[0, 1, 2].map((k) => P[f[1] * 3 + k] - P[f[0] * 3 + k])); e.addScaledVector(n, -e.dot(n)).normalize(); return [e, new T.Vector3().crossVectors(n, e), n].map((x) => x.toArray()) }
  /** S: { P: tela simulata nel mondo, R: matrici delle ossa, giri }. Torna d, n (a riposo) e conca (quanto è scavata la stoffa, metri) per ogni vertice. */
  forma(S) {
    const { G } = this, P = S.P, N = normali(P, G.F, G.n), W = new Float64Array(NV * 3), Q = new Float64Array(NV * 3), d = new Float32Array(NV * 3), n = new Float32Array(NV * 3), cur = new Float32Array(NV), v = new T.Vector3(), m3 = new T.Matrix3()
    for (const q of this.v) { const c = this.punto(P, N, q.f, q.h), R = this.terna(P, N, q.f, q.h); for (let k = 0; k < 3; k++) { W[q.i * 3 + k] = c[k] + scala * (R[0][k] * q.r[0] + R[1][k] * q.r[1] + R[2][k] * q.r[2]); Q[q.i * 3 + k] = R[2][k] } if (this.pezza[q.i]) { const a = [A.normal.getX(q.i), A.normal.getY(q.i), A.normal.getZ(q.i)], l = q.R.map((e) => e[0] * a[0] + e[1] * a[1] + e[2] * a[2]); for (let k = 0; k < 3; k++) Q[q.i * 3 + k] = R[0][k] * l[0] + R[1][k] * l[1] + R[2][k] * l[2] } }
    const NN = normali(W, this.X, NV), vic = this.vic ??= (() => { const V = new Map(); for (const [a, b, c] of this.X) for (const [x, y] of [[a, b], [b, c], [c, a], [b, a], [c, b], [a, c]]) (V.get(x) ?? V.set(x, new Set()).get(x)).add(y); return V })()
    let conca = new Float32Array(NV); for (const [i, V] of vic) { let s = 0; for (const j of V) s += (W[j * 3] - W[i * 3]) * NN[i * 3] + (W[j * 3 + 1] - W[i * 3 + 1]) * NN[i * 3 + 1] + (W[j * 3 + 2] - W[i * 3 + 2]) * NN[i * 3 + 2]; conca[i] = s / V.size }
    for (let r = 0; r < 3; r++) { const c = conca.slice(); for (const [i, V] of vic) { let s = c[i]; for (const j of V) s += c[j]; conca[i] = s / (V.size + 1) } }
    for (const q of this.v) {
      const i = q.i, s = this.sal[i], M = this.ossa(S, i), inv = M.clone().invert(); if (!this.pezza[i]) { for (let k = 0; k < 3; k++) Q[i * 3 + k] = NN[s * 3 + k]; cur[i] = -conca[s] }
      v.set(W[i * 3], W[i * 3 + 1], W[i * 3 + 2]).applyMatrix4(inv); d[i * 3] = v.x - A.position.getX(i); d[i * 3 + 1] = v.y - A.position.getY(i); d[i * 3 + 2] = v.z - A.position.getZ(i)
      v.set(Q[i * 3], Q[i * 3 + 1], Q[i * 3 + 2]).applyMatrix3(m3.setFromMatrix4(inv)).normalize(); n[i * 3] = v.x; n[i * 3 + 1] = v.y; n[i * 3 + 2] = v.z
      if (q.sotto > 0) { const t = 1 - q.sotto; for (let k = 0; k < 3; k++) { d[i * 3 + k] *= t; n[i * 3 + k] = n[i * 3 + k] * t + A.normal.array[i * 3 + k] * q.sotto } cur[i] *= t } // sotto le cinghie resta la giacca di prima
    } return { d, n, cur, W }
  }
  /** Di quanto spostare le coordinate dei colori: cuciture e strisce si disegnano sulla tela liscia, non sulla vecchia forma piegata. */
  colori() { const o = new Float32Array(NV * 3); for (const q of this.v) for (let k = 0; k < 3; k++) o[q.i * 3 + k] = (q.q[k] - A.position.array[q.i * 3 + k]) * (1 - q.sotto); return o }
  /** Le ossa di un vertice, col braccio che si torce poco alla volta: la stessa somma di giacca-sarto.js nel disegno. */
  ossa(S, i) {
    const M = new T.Matrix4(), e = M.elements; e.fill(0); const x = A.position.getX(i), p = new T.Vector3(x, A.position.getY(i), A.position.getZ(i))
    for (let j = 0; j < 4; j++) { const w = A.skinWeight.getComponent(i, j), o = A.skinIndex.getComponent(i, j); if (!w) continue; let B = S.R[o]; B = B.elements ? B : new T.Matrix4().fromArray(B)
      if (o === 6 || o === 10) { const l = o === 6 ? 'L' : 'R', { S: s0, E, k } = snodi[l], a = (1 - li(-.02, .96, p.clone().sub(s0).dot(k) / s0.distanceTo(E))) * S.giri[o === 6 ? 0 : 1]; B = B.clone().multiply(new T.Matrix4().makeTranslation(s0.x, s0.y, s0.z)).multiply(new T.Matrix4().makeRotationAxis(k, a)).multiply(new T.Matrix4().makeTranslation(-s0.x, -s0.y, -s0.z)) }
      for (let k = 0; k < 16; k++) e[k] += w * B.elements[k] } return M
  }
}
export { NV }
