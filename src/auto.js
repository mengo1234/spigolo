// Le macchine ferme nei parcheggi: una sola carrozzeria (una familiare qualunque, senza marca) ripetuta con istanze di colore
// e misura diversi, i particolari (vetri, gomme, cerchi, fanali) a parte, e la neve della notte sul tetto di qualcuna.
import * as THREE from 'three'

const lin = (h) => new THREE.Color(h)
class Lamiera {
  constructor() { this.p = []; this.c = []; this.i = [] }
  v(x, y, z, c) { this.p.push(x, y, z); this.c.push(c.r, c.g, c.b); return this.p.length / 3 - 1 }
  q(a, b, c, d) { this.i.push(a, b, c, a, c, d) }
  quad(A, B, C, D, c) { this.q(this.v(...A, c), this.v(...B, c), this.v(...C, c), this.v(...D, c)) }
  /** Una pelle fra sezioni: ogni sezione è [z, [x, y]…] dal fianco destro a quello sinistro passando sopra. */
  pelle(sez, c) { const r = sez.map(([z, ...P]) => P.map(([x, y]) => this.v(x, y, z, c))); for (let k = 1; k < r.length; k++) for (let j = 1; j < r[k].length; j++) this.q(r[k - 1][j - 1], r[k - 1][j], r[k][j], r[k][j - 1]) }
  scatola(x, y, z, w, h, d, c) { const a = w / 2, b = h / 2, e = d / 2, P = (i, j, k) => [x + i * a, y + j * b, z + k * e]; for (const [n, u, v] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]]) this.quad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => P(n[0] + s * u[0] + t * v[0], n[1] + s * u[1] + t * v[1], n[2] + s * u[2] + t * v[2])), c) }
  chiudi() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.computeVertexNormals(); return g }
}
let PEZZI
function pezzi() {
  if (PEZZI) return PEZZI
  const B = lin(0xffffff), S = new Lamiera(), D = new Lamiera(), N = new Lamiera(), nero = lin(0x0c0d10), vetro = lin(0x16202b), gomma = lin(0x131416), cerchio = lin(0x8c9298)
  // la scocca: [z, mezza larghezza, sotto, cintura (cofano o spalla)]
  const anello = ([z, w, b, t]) => [z, [w * 0.93, b], [w, b + 0.14], [w, (b + t) / 2 + 0.05], [w * 0.965, t - 0.07], [w * 0.88, t], [0, t + 0.025], [-w * 0.88, t], [-w * 0.965, t - 0.07], [-w, (b + t) / 2 + 0.05], [-w, b + 0.14], [-w * 0.93, b]]
  const scocca = [[-2.24, 0.74, 0.42, 0.9], [-2.2, 0.82, 0.3, 0.97], [-2.02, 0.88, 0.24, 1.0], [-1.3, 0.905, 0.22, 1.0], [0, 0.905, 0.22, 0.97], [0.95, 0.9, 0.22, 0.95], [1.5, 0.89, 0.23, 0.9], [1.95, 0.85, 0.26, 0.82], [2.16, 0.76, 0.32, 0.73], [2.24, 0.66, 0.4, 0.62]]
  S.pelle(scocca.map(anello), B)
  for (const [k, f] of [[0, -1], [scocca.length - 1, 1]]) { const [z, ...P] = anello(scocca[k]), c = P.map(([x, y]) => S.v(x, y, z, B)); for (let j = 0; j < 5; j++) f > 0 ? S.q(c[j], c[j + 1], c[10 - j - 1], c[10 - j]) : S.q(c[10 - j], c[10 - j - 1], c[j + 1], c[j]) }
  // l'abitacolo: vetri tutto intorno, tetto e montanti del colore della scocca
  const giu = [[-2.02, 0.74], [-1.2, 0.79], [0.05, 0.79], [1.12, 0.74]], su = [[-1.78, 0.6], [-1.15, 0.63], [-0.1, 0.63], [0.34, 0.59]], yb = 0.97, yt = 1.45
  for (const l of [-1, 1]) for (let k = 0; k < 3; k++) { const q = [[l * giu[k + 1][1], yb, giu[k + 1][0]], [l * giu[k][1], yb, giu[k][0]], [l * su[k][1], yt, su[k][0]], [l * su[k + 1][1], yt, su[k + 1][0]]]; D.quad(...(l > 0 ? q : q.reverse()), vetro) }
  D.quad([-giu[3][1], yb, giu[3][0]], [giu[3][1], yb, giu[3][0]], [su[3][1], yt, su[3][0]], [-su[3][1], yt, su[3][0]], vetro); D.quad([giu[0][1], yb, giu[0][0]], [-giu[0][1], yb, giu[0][0]], [-su[0][1], yt, su[0][0]], [su[0][1], yt, su[0][0]], vetro)
  const tetto = (T, a, c, m = 0) => T.pelle([[su[0][0] - 0.06 + m, 0.92], [su[0][0] + 0.12 + m, 1], [-0.7, 1.02], [su[3][0] - 0.2 - m, 1], [su[3][0] + 0.04 - m, 0.93]].map(([z, f], i, q) => { const w = 0.64 - m, e = i === 0 || i === q.length - 1 ? 0 : a; return [z, [w * f, yt - 0.03], [w * f * 0.94, yt + 0.02 + e * 0.7], [w * 0.5, yt + 0.05 + e], [-w * 0.5, yt + 0.05 + e], [-w * f * 0.94, yt + 0.02 + e * 0.7], [-w * f, yt - 0.03]] }), c)
  tetto(S, 0.02, B); tetto(N, 0.16, lin(0xf2f6fc), 0.05)
  N.pelle([[1.2, 0.93], [1.35, 1.03], [1.75, 0.98], [2.02, 0.84]].map(([z, y], i) => [z, [0.72, y - 0.05], [0.6, y + (i % 3 ? 0.05 : -0.02)], [0, y + (i % 3 ? 0.08 : 0)], [-0.6, y + (i % 3 ? 0.05 : -0.02)], [-0.72, y - 0.05]]), lin(0xf2f6fc))
  for (const l of [-1, 1]) for (const k of [0, 1, 2, 3]) { const a = [l * (giu[k][1] + 0.012), yb - 0.02, giu[k][0]], b = [l * (su[k][1] + 0.012), yt, su[k][0]], w = k === 1 || k === 2 ? 0.045 : 0.06, q = [[a[0], a[1], a[2] + w], [a[0], a[1], a[2] - w], [b[0], b[1], b[2] - w], [b[0], b[1], b[2] + w]]; S.quad(...(l > 0 ? q : q.reverse()), B) }
  // passaruota, gomme e cerchi
  for (const l of [-1, 1]) for (const z of [-1.36, 1.38]) {
    const disco = (r, x, c, y = 0.33) => { const o = D.v(l * x, y, z, c), n = 14, a = []; for (let k = 0; k <= n; k++) a.push(D.v(l * x, y + r * Math.sin(k / n * 6.2832), z + r * Math.cos(k / n * 6.2832), c)); for (let k = 0; k < n; k++) l > 0 ? D.i.push(o, a[k + 1], a[k]) : D.i.push(o, a[k], a[k + 1]) }
    disco(0.4, 0.912, nero, 0.35); disco(0.325, 0.93, gomma); disco(0.225, 0.937, cerchio); disco(0.07, 0.942, nero)
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.2832 + 0.6, c = Math.cos(a), s = Math.sin(a), P = (r, t) => [l * 0.941, 0.33 + r * s + t * c, z + r * c - t * s], q = [P(0.09, -0.03), P(0.2, -0.055), P(0.2, 0.055), P(0.09, 0.03)]; D.quad(...(l > 0 ? q.reverse() : q), nero) }
    const n = 14; for (let k = 0; k < n; k++) { const A = k / n * 6.2832, C = (k + 1) / n * 6.2832, P = (a, x) => [l * x, 0.33 + 0.325 * Math.sin(a), z + 0.325 * Math.cos(a)], q = [P(A, 0.7), P(C, 0.7), P(C, 0.93), P(A, 0.93)]; D.quad(...(l > 0 ? q : q.reverse()), gomma) }
  }
  // fanali, calandra, targhe vuote, specchietti, fascia sotto
  for (const l of [-1, 1]) { D.scatola(l * 0.56, 0.68, 2.17, 0.3, 0.12, 0.1, lin(0xe9eef2)); D.scatola(l * 0.7, 0.84, -2.2, 0.2, 0.2, 0.08, lin(0x8c1513)); D.scatola(l * 0.97, 0.99, 0.82, 0.16, 0.12, 0.1, nero); D.scatola(l * 0.89, 0.27, 0, 0.06, 0.12, 2.0, nero); for (const z of [-0.45, 0.45]) D.scatola(l * 0.905, 0.8, z, 0.02, 0.03, 0.16, nero) }
  D.scatola(0, 0.56, 2.22, 0.8, 0.14, 0.06, nero); D.scatola(0, 0.36, 2.19, 1.2, 0.1, 0.08, nero); D.scatola(0, 0.42, -2.21, 1.3, 0.14, 0.08, nero); D.scatola(0, 0.44, 2.245, 0.46, 0.1, 0.02, lin(0xd9dcdf)); D.scatola(0, 0.7, -2.235, 0.46, 0.1, 0.02, lin(0xd9dcdf))
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o })
  return (PEZZI = { scocca: [S.chiudi(), std({ roughness: 0.34, metalness: 0.35, side: THREE.DoubleSide })], resto: [D.chiudi(), std({ roughness: 0.38, metalness: 0.1 })], neve: [N.chiudi(), std({ roughness: 0.92, side: THREE.DoubleSide })] })
}
const COLORI = [0xc9ced4, 0x15181d, 0x7d858d, 0x8c1a1a, 0x1c3f7a, 0x33383e, 0xe8e8e4, 0x20463a, 0xf2f2f0, 0x4a5a68]
/** Un parcheggio di macchine: `posti` = [{ m: Matrix4, seme }]. */
export function automobili(posti, caso) {
  const G = new THREE.Group(), P = pezzi(), conNeve = posti.filter((p) => caso(p.seme, 3) > 0.45)
  for (const [nome, lista] of [['scocca', posti], ['resto', posti], ['neve', conNeve]]) {
    if (!lista.length) continue
    const o = new THREE.InstancedMesh(...P[nome], lista.length); lista.forEach((p, i) => { o.setMatrixAt(i, p.m); if (nome === 'scocca') o.setColorAt(i, new THREE.Color(COLORI[Math.floor(caso(p.seme, 7) * COLORI.length)])) })
    o.castShadow = nome !== 'neve'; o.receiveShadow = true; o.computeBoundingSphere(); G.add(o)
  }
  return G
}
