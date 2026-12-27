// Pali e stanghe come li fa il bosco: mai perfettamente tondi né dritti, coi nodi, più grossi al piede, la testa segata a sbieco e smussata.
// Le usano le staccionate di stazioni, rifugi e paese. Solo numeri: vanno bene anche negli operai.
import * as THREE from 'three'
import { TAVOLE } from './disegni-misure.js'

const caso = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }, V = (a) => new THREE.Vector3(...a), PI = Math.PI
/** Da una griglia di punti (giri × lati) a una geometria coi triangoli sciolti e le normali morbide. */
function pelle(G, lati, uv) {
  const n = G.length, p = [], u = []
  const N = G.map((giro, i) => giro.map((_, k) => { const a = G[Math.max(0, i - 1)][k], b = G[Math.min(n - 1, i + 1)][k], c = giro[(k + lati - 1) % lati], d = giro[(k + 1) % lati]; return new THREE.Vector3().subVectors(d, c).cross(new THREE.Vector3().subVectors(b, a)).normalize() })), m = []
  const metti = (i, k) => { const q = G[i][k % lati], w = N[i][k % lati]; p.push(q.x, q.y, q.z); m.push(w.x, w.y, w.z); u.push(...uv(i, k)) }
  for (let i = 0; i + 1 < n; i++) for (let k = 0; k < lati; k++) { metti(i, k); metti(i, k + 1); metti(i + 1, k + 1); metti(i, k); metti(i + 1, k + 1); metti(i + 1, k) }
  return { p, m, u }
}
const geometria = ({ p, m, u }) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(m, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g }
/** Un tronco sottile da A a B: raggi r e r2. `spacco` = [x, y, z]: da quella parte è segato in due e resta piatto (le mezze stanghe). `freccia`: di quanto si piega al centro. */
export function fusto(A, B, r, r2 = r, { seme = 1, lati = 12, giri = 5, storto = 0.012, freccia = 0, spacco = null, sbieco = 0.12 } = {}) {
  const a = V(A), b = V(B), t = b.clone().sub(a), L = t.length(); t.divideScalar(L)
  const X = new THREE.Vector3().crossVectors(Math.abs(t.y) > 0.9 ? V([1, 0, 0]) : V([0, 1, 0]), t).normalize(), Y = new THREE.Vector3().crossVectors(t, X), S = spacco && V(spacco).normalize()
  const f1 = caso(seme) * 6.3, f2 = caso(seme + 3) * 6.3, nodo = [caso(seme + 7), caso(seme + 11) * 2 * PI, caso(seme + 13), caso(seme + 17) * 2 * PI], G = [], T = []
  const anello = (s, k, sega = 0) => { // s lungo il palo 0..1, k quanto è pieno (lo smusso delle teste)
    const c = a.clone().addScaledVector(t, s * L).addScaledVector(X, storto * Math.sin(s * PI * 1.3 + f1)).addScaledVector(Y, storto * Math.sin(s * PI * 1.7 + f2)); c.y -= freccia * Math.sin(s * PI)
    return Array.from({ length: lati }, (_, j) => {
      const w = j / lati * 2 * PI, d = X.clone().multiplyScalar(Math.cos(w)).addScaledVector(Y, Math.sin(w)); let q = (r + (r2 - r) * s) * k * (1 + 0.045 * Math.sin(w * 2 + f1) + 0.03 * Math.sin(w * 3 + f2 + s * 2) + 0.025 * Math.sin(s * 9 + f1 + w))
      for (let n = 0; n < 4; n += 2) { const e = Math.abs(((w - nodo[n + 1] + 3 * PI) % (2 * PI)) - PI), h = (s - nodo[n]) * L; q *= 1 + 0.13 * Math.exp(-(e * e * 5 + h * h * 220)) }
      if (S) { const v = d.dot(S); if (v > 0.22) q = Math.min(q, 0.3 * (r + (r2 - r) * s) * k / v) }
      return c.clone().addScaledVector(d, q).addScaledVector(t, sega * Math.cos(w - f2) * q)
    })
  }
  const agg = (s, k, sega) => { G.push(anello(s, k, sega)); T.push(s * L) }, sm = Math.min(0.2, r * 0.22 / L); agg(0, 0.84, -sbieco * 0.4); agg(sm, 1, -sbieco * 0.3); for (let i = 1; i < giri; i++) agg(i / giri, 1); agg(1 - sm, 1, sbieco); agg(1, 0.84, sbieco)
  const Q = pelle(G, lati, (i, k) => [T[i], Math.abs(((2 * k / lati) % 2) - 1)])
  for (const [giro, v] of [[G[0], -1], [G.at(-1), 1]]) { // le teste segate
    const c = giro.reduce((s, q) => s.add(q), new THREE.Vector3()).divideScalar(lati), n = new THREE.Vector3().crossVectors(giro[0].clone().sub(c), giro[lati >> 2].clone().sub(c)).normalize(); if (n.dot(t) * v < 0) n.negate()
    for (let k = 0; k < lati; k++) { const [i, j] = v > 0 ? [k, (k + 1) % lati] : [(k + 1) % lati, k]; for (const q of [c, giro[i], giro[j]]) { Q.p.push(q.x, q.y, q.z); Q.m.push(n.x, n.y, n.z); Q.u.push(0.02, 0.5) } }
  }
  return geometria(Q)
}
/** Le coordinate del disegno del legno di edile.js: la vena corre lungo il palo, ogni pezzo pesca una tavola sua. */
export function vena(g, metri, n) { const u = g.attributes.uv.array.slice(), u0 = caso(n) * 5, t = Math.floor(caso(n * 3 + 1) * TAVOLE); for (let i = 0; i < u.length; i += 2) { u[i] = u0 + u[i] / metri; u[i + 1] = (t + 0.15 + 0.7 * u[i + 1]) / TAVOLE } g.setAttribute('uvM', new THREE.BufferAttribute(u, 2)); return g }
/** Il berretto di neve su una testa: panciuto, storto dalla parte del vento, sporge e fa il labbro sotto. Il centro della base è l'origine. */
export function berretto(r, h, seme = 1, lati = 14) {
  const P = [[0.72, -0.10], [1.05, -0.07], [1.17, 0.10], [1.15, 0.34], [1.0, 0.62], [0.74, 0.86], [0.4, 0.98], [0.02, 1]], f = caso(seme) * 6.3, G = []
  for (const [q, y] of P) G.push(Array.from({ length: lati }, (_, k) => { const w = -k / lati * 2 * PI, e = 1 + 0.09 * Math.sin(w + f) + 0.05 * Math.sin(w * 2 + f * 2) + 0.03 * Math.sin(w * 5 + f + y * 4); return new THREE.Vector3(Math.cos(w) * r * q * e + r * 0.16 * y, h * (y + (y < 0 ? 0.09 * Math.sin(w * 3 + f) : 0.04 * Math.sin(w + f))), Math.sin(w) * r * q * e) }))
  return geometria(pelle(G, lati, (i, k) => [i, k]))
}
/** La neve posata lungo una stanga, a pezzi: dove il vento l'ha portata via si rivede il legno. Restituisce le geometrie. */
export function filoDiNeve(A, B, r, { seme = 1, alto = 0.03, freccia = 0, tratto = 0.12, vuoti = 0.7 } = {}) {
  const a = V(A), d = V(B).sub(a), L = d.length(), o = new THREE.Vector3(-d.z, 0, d.x).normalize(), fuori = []; let s = 0.03 + 0.12 * caso(seme), n = 0
  while (s < 0.95) {
    const e = Math.min(0.97, s + (0.35 + 1.0 * caso(seme + n * 3.1)) * tratto / 0.12 / L), pezzi = Math.max(3, Math.round((e - s) * L / tratto)), G = [], K = [[-0.95, -0.35], [-1.02, 0.12], [-0.6, 0.78], [0, 1], [0.6, 0.78], [1.02, 0.12], [0.95, -0.35], [0, -0.5]]
    for (let i = 0; i <= pezzi; i++) { const t = s + (e - s) * i / pezzi, v = i / pezzi, k = Math.min(1, Math.sin(v * PI) * 2.6 + 0.02) ** 0.6 * (0.8 + 0.3 * caso(seme + i * 1.7 + n)); const c = a.clone().addScaledVector(d, t); c.y += r * 0.8 - freccia * Math.sin(t * PI); G.push(K.map(([x, y]) => c.clone().addScaledVector(o, x * r * 0.78 * (0.35 + 0.65 * k) + r * 0.1 * Math.sin(i * 1.3 + seme)).add(new THREE.Vector3(0, alto * y * k, 0)))) }
    fuori.push(geometria(pelle(G, K.length, (i, k) => [i, k]))); s = e + (0.12 + vuoti * caso(seme + n * 5.3)) / L; n++
  }
  return fuori
}
/** Una staccionata lungo una spezzata: pali piantati e mezze stanghe inchiodate da un lato, a teste sfalsate. `suolo(x, z)` dà la quota.
 *  Restituisce liste di geometrie già a posto: { pali, stanghe, neve, chiodi, piedi: [[x, y, z, r]…] }. */
export function staccionata(punti, suolo, { righe = 3, alto = 1.2, passo = 1.9, r = 0.066, rs = 0.052, sotto = 0.38, sopra = 1.08, neve = true, lati = 12, seme = 1 } = {}) {
  const pali = [], stanghe = [], bianca = [], chiodi = [], piedi = []; let n = seme * 7.3
  for (let i = 0; i + 1 < punti.length; i++) {
    const [ax, az] = punti[i], [bx, bz] = punti[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < 0.2) continue; const k = Math.max(1, Math.round(L / passo)), tx = (bx - ax) / L, tz = (bz - az) / L, nx = -tz, nz = tx
    const P = (t) => { const x = ax + (bx - ax) * t, z = az + (bz - az) * t; return [x, suolo(x, z), z] }
    for (let j = i ? 1 : 0; j <= k; j++) {
      const [x, y, z] = P(j / k), h = alto + 0.12 * (caso(++n) - 0.35), pa = 0.05 * (caso(n * 3) - 0.5), pb = 0.05 * (caso(n * 5) - 0.5), rr = r * (0.92 + 0.2 * caso(n * 2)), cima = [x + pa, y + h, z + pb]
      pali.push(fusto([x - pa * 0.35, y - 0.35, z - pb * 0.35], cima, rr * 1.08, rr * 0.94, { seme: n, lati, storto: 0.007, sbieco: 0.16 })); piedi.push([x, y, z, rr])
      if (neve && caso(n * 7) > 0.14) bianca.push(berretto(rr * 0.96, 0.05 + 0.055 * caso(n * 9), n).translate(...cima))
    }
    for (let j = 0; j < k; j++) for (let q = 0; q < righe; q++) {
      const a = P(j / k), b = P((j + 1) / k), s = n + j * 13 + q * 31, h = sotto + q * (sopra - sotto) / Math.max(1, righe - 1), f = r * 0.98 + rs * 0.28, v = (j % 2 ? 1 : -1) * 0.022, e = 0.09 + 0.07 * caso(s), e2 = 0.09 + 0.07 * caso(s + 1)
      const A = [a[0] - tx * e + nx * f, a[1] + h + v + 0.03 * (caso(s + 2) - 0.5), a[2] - tz * e + nz * f], B = [b[0] + tx * e2 + nx * f, b[1] + h + v + 0.03 * (caso(s + 3) - 0.5), b[2] + tz * e2 + nz * f], g = 0.008 + 0.018 * caso(s + 4), r1 = rs * (0.94 + 0.2 * caso(s + 5)), r2 = r1 * (0.78 + 0.14 * caso(s + 6)), giro = caso(s + 7) > 0.5
      stanghe.push(fusto(A, B, giro ? r2 : r1, giro ? r1 : r2, { seme: s, lati: Math.max(8, lati - 2), storto: 0.011, freccia: g, spacco: [-nx, 0, -nz], sbieco: 0.08 }))
      if (neve) bianca.push(...filoDiNeve(A, B, (r1 + r2) / 2, { seme: s, alto: q === righe - 1 ? 0.036 : 0.022, freccia: g }))
      for (const [c, t] of [[a, 0.02], [b, -0.02]]) chiodi.push(new THREE.CylinderGeometry(0.011, 0.012, 0.012, 8).rotateX(PI / 2).rotateY(Math.atan2(nx, nz)).translate(c[0] + tx * t + nx * (f + rs * 0.96), c[1] + h + v, c[2] + tz * t + nz * (f + rs * 0.96)))
    }
  }
  return { pali, stanghe, neve: bianca, chiodi, piedi }
}
