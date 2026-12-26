// La dotazione dei carabinieri sugli sci: cinturone con fibbia, fondina, porta manette, radio sul petto col suo microfono a spirale.
// Tutto cucito nel corpo (una maglia sola con la persona), appoggiato alla giacca vera: ogni pezzo segue le ossa del punto dove è agganciato.
// I colori stanno nel posto «costume»: 0 nero, 1 metallo, 2 grigio scuro, 3 rosso.
import * as THREE from 'three'
import { Nastri, SCALA } from './capelli.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
/** Un parallelepipedo con gli spigoli smussati. */
function scatola(l, a, p, r = 0.004) { const g = new THREE.BoxGeometry(l, a, p, 3, 3, 3), P = g.attributes.position, N = g.attributes.normal, h = [l / 2, a / 2, p / 2], v = V(0, 0, 0), q = V(0, 0, 0); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const c = [v.x, v.y, v.z].map((x, k) => (Math.abs(x) > h[k] - 1e-6 ? Math.sign(x) * h[k] : Math.sign(x) * (h[k] - r))), b = c.map((x, k) => Math.max(-h[k] + r, Math.min(h[k] - r, x))); q.set(c[0] - b[0], c[1] - b[1], c[2] - b[2]).normalize(); P.setXYZ(i, b[0] + q.x * r, b[1] + q.y * r, b[2] + q.z * r); N.setXYZ(i, q.x, q.y, q.z) } return g }
/** I vertici della giacca: servono per sapere dov'è la stoffa e quali ossa la muovono. */
function giacca(z) { const o = []; for (let i = 0; i < z.n; i += 2) { const k = (z.v0 + i) * 11, b = (z.v0 + i) * 22; o.push([z.i16[k] * SCALA, z.i16[k + 1] * SCALA, z.i16[k + 2] * SCALA, b]) } return o }

export function dotazione(z, fine = 0) {
  const G = giacca(z), F = new Nastri(), vicino = (p) => { let d = 1e9, k = 0; for (const g of G) { const q = (g[0] - p.x) ** 2 + (g[1] - p.y) ** 2 + (g[2] - p.z) ** 2; if (q < d) { d = q; k = g[3] } } return [[...z.u8.slice(k + 14, k + 18)], [...z.u8.slice(k + 18, k + 22)]] }
  /** Quanto è lontana la stoffa dall'asse del busto a quell'altezza e in quella direzione (0 = davanti, π/2 = sinistra di chi la porta). */
  const fuori = (y, a, alto = 0.022) => { const s = Math.sin(a), c = Math.cos(a); let r = 0; for (const [x, yy, zz] of G) if (Math.abs(yy - y) < alto && Math.abs(x) < 0.215) { const d = x * s + zz * c; if (d > r && Math.abs(x * c - zz * s) < 0.028) r = d } return r || 0.13 }
  const metti = (g, m, tinta, ossa) => { const n = F.P.length / 3, P = g.attributes.position, N = g.attributes.normal, p = V(0, 0, 0), q = new THREE.Matrix3().getNormalMatrix(m); for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(m); F.P.push(p.x, p.y, p.z); p.fromBufferAttribute(N, i).applyMatrix3(q).normalize(); F.N.push(p.x, p.y, p.z); F.T.push(tinta); F.U.push(0.5, 0.5); F.O.push(...ossa[0]); F.W.push(...ossa[1]) } const I = g.index ? g.index.array : Array.from({ length: P.count }, (_, i) => i); for (const i of I) F.I.push(n + i) }
  /** Un punto sulla stoffa, col suo sistema: x a destra di chi guarda la persona, y in su, z in fuori. */
  const base = (y, a, su = 0) => { const r = fuori(y, a) + su, d = V(Math.sin(a), 0, Math.cos(a)); return new THREE.Matrix4().makeBasis(V(Math.cos(a), 0, -Math.sin(a)), V(0, 1, 0), d).setPosition(d.multiplyScalar(r).setY(y)) }
  const su = (M, x, y, z, rx = 0, ry = 0, rz = 0) => M.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z))

  // ── il cinturone: un nastro alto quattro centimetri e mezzo, che stringe la giacca
  const Y = 1.005, n = fine ? 26 : 52, raggi = Array.from({ length: n }, (_, i) => fuori(Y, i / n * 2 * Math.PI, 0.026)), H = [[-0.0225, 0], [-0.0215, 0.0045], [0.0215, 0.0045], [0.0225, 0]], v0 = F.P.length / 3
  for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI, r = (raggi[(i + n - 1) % n] + raggi[i % n] * 2 + raggi[(i + 1) % n]) / 4 + 0.002, w = vicino(V(Math.sin(a) * r, Y, Math.cos(a) * r)); H.forEach(([h, s], k) => { F.P.push(Math.sin(a) * (r + s), Y + h, Math.cos(a) * (r + s)); const ny = k === 0 ? -0.9 : k === 3 ? 0.9 : 0, q = Math.sqrt(1 - ny * ny); F.N.push(Math.sin(a) * q, ny, Math.cos(a) * q); F.T.push(0); F.U.push(0.5, 0.5); F.O.push(...w[0]); F.W.push(...w[1]) }); if (i) for (let k = 0; k < 3; k++) { const a0 = v0 + (i - 1) * 4 + k, b0 = v0 + i * 4 + k; F.I.push(a0, b0, b0 + 1, a0, b0 + 1, a0 + 1) } }
  { const M = base(Y, 0, 0.006), w = vicino(V(0, Y, 0.14)); metti(scatola(0.062, 0.050, 0.007, 0.003), su(M, 0, 0, 0.002), 2, w); metti(scatola(0.046, 0.034, 0.006, 0.0025), su(M, 0, 0, 0.0055), 1, w) }
  // ── fondina a destra, con il calcio che spunta; porta manette e guanti a sinistra, tasca dietro
  { const M = base(Y, -1.62, 0.018), w = vicino(V(-0.18, Y, 0)), q = scatola(0.056, 0.145, 0.034, 0.009), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const t = (0.0725 - P.getY(i)) / 0.145; P.setX(i, P.getX(i) * (1 - 0.32 * t) + 0.006 * t) } metti(q, su(M, 0, -0.052, 0.006, 0, 0, 0.05), 0, w); metti(scatola(0.030, 0.062, 0.024, 0.008), su(M, -0.014, 0.046, 0.006, 0, 0, 0.30), 2, w); metti(scatola(0.060, 0.018, 0.038, 0.005), su(M, 0, 0.008, 0.006, 0, 0, 0.05), 2, w) }
  { const M = base(Y, 1.15, 0.013), w = vicino(V(0.17, Y, 0.06)); metti(scatola(0.062, 0.066, 0.024, 0.007), su(M, 0, -0.006, 0), 0, w); metti(scatola(0.063, 0.030, 0.026, 0.006), su(M, 0, 0.014, 0.001), 2, w); if (!fine) metti(new THREE.CylinderGeometry(0.0055, 0.0055, 0.004, 10).rotateX(Math.PI / 2), su(M, 0, 0.005, 0.015), 1, w) }
  { const M = base(Y, 1.75, 0.012), w = vicino(V(0.18, Y, -0.02)); metti(scatola(0.040, 0.092, 0.022, 0.007), su(M, 0, -0.016, 0), 0, w) }
  // ── la radio: sul petto a destra di chi la porta, sotto la banda, con antenna e manopola
  { const M = base(1.180, -0.62, -0.004), w = vicino(V(-0.09, 1.2, 0.12)); metti(scatola(0.056, 0.100, 0.028, 0.006), su(M, 0, -0.012, 0), 0, w); metti(scatola(0.050, 0.062, 0.022, 0.005), su(M, 0, 0.052, 0.001), 2, w); metti(scatola(0.034, 0.018, 0.004, 0.0015), su(M, 0, 0.058, 0.0125), 0, w)
    metti(new THREE.CylinderGeometry(0.0034, 0.0046, 0.105, fine ? 6 : 10), su(M, -0.016, 0.133, 0), 0, w); if (!fine) { metti(new THREE.CylinderGeometry(0.0052, 0.0056, 0.010, 12), su(M, 0.012, 0.087, 0), 0, w); metti(new THREE.CylinderGeometry(0.0022, 0.0022, 0.004, 8), su(M, 0.001, 0.085, 0.004), 3, w) }
    // il microfono sta sullo spallaccio, il cavo a spirale scende alla radio
    const Q = base(1.462, -0.86, -0.010), wq = vicino(V(-0.11, 1.46, 0.07)); metti(scatola(0.038, 0.054, 0.020, 0.006), su(Q, 0.006, 0, 0, -0.18, 0, 0.12), 0, wq); if (!fine) for (let k = 0; k < 4; k++) metti(scatola(0.022, 0.0022, 0.002, 0.0008), su(Q, 0.006, 0.013 - k * 0.0055, 0.0105, -0.18, 0, 0.12), 2, wq)
    const A = V(0.010, -0.030, 0.006).applyMatrix4(Q), B = V(0.020, 0.086, 0.004).applyMatrix4(M), giri = 17, C = Array.from({ length: giri * 8 + 1 }, (_, i) => { const t = i / (giri * 8), f = i / 8 * 2 * Math.PI, r = 0.0052 * Math.min(1, t * 10, (1 - t) * 10); return A.clone().lerp(B, t).add(V(-0.040 * Math.sin(Math.PI * t) + r * Math.cos(f), 0, 0.012 * Math.sin(Math.PI * t) + r * Math.sin(f))) })
    metti(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fine ? [A, A.clone().lerp(B, 0.5).add(V(-0.040, 0, 0.010)), B] : C), fine ? 6 : giri * 8, fine ? 0.005 : 0.0017, fine ? 4 : 5), new THREE.Matrix4(), 0, wq) }
  return Object.assign(F.pezzo(7), {})
}
