// La forma dei mammut, senza grafica: gira anche in un lavoratore a parte (mammut.worker.js). Unità del modello: la spalla sta a 1; avanti è +z.
// `yield* scolpisciMammut(eta)`: 0 cucciolo, 1 adulto; una volta sola per età.
import * as THREE from 'three'
import { F, fondiForme, scolpisciPiano, nuvole, caso } from './scultura.js'

const { sin, cos, abs, max, min, hypot, PI, exp, sqrt } = Math, V = (...a) => new THREE.Vector3(...a)
const liscio = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, lim = (x, a, b) => min(b, max(a, x))
/** Le ossa: 0 corpo, 1 testa, 2–8 proboscide, 9–10 orecchie, 11–18 zampe (coscia e gamba: davanti sx, dx, dietro sx, dx), 19–20 coda, 21–24 piedi. */
export const TROMBA = 2, ORECCHIE = 9, ZAMPE = 11, CODA = 19, PIEDI = 21, N = 25

/** I punti del corpo, per età. */
export function misure(e) {
  const m = (b, a) => b + (a - b) * e, tromba = [[0, 0.93, 0.79], [0, 0.82, 0.862], [0, 0.70, 0.888], [0, m(0.585, 0.565), 0.888], [0, m(0.47, 0.43), 0.878], [0, m(0.36, 0.30), 0.876], [0, m(0.262, 0.175), 0.90], [0, m(0.195, 0.085), 0.958]].map(([x, y, z]) => [x, y + m(0, 0.05), z + m(0, 0.01)])
  const zampa = (l, d) => d ? { anca: [l * 0.155, 0.60, 0.27], ginocchio: [l * 0.152, 0.325, 0.282], piede: [l * 0.150, 0.075, 0.275] } : { anca: [l * 0.150, 0.58, -0.27], ginocchio: [l * 0.147, 0.325, -0.232], piede: [l * 0.147, 0.075, -0.262] }
  return { m, tromba, zampe: [zampa(1, 1), zampa(-1, 1), zampa(1, 0), zampa(-1, 0)], testa: [0, 0.90, 0.44], orecchio: (l) => [l * 0.172, 1.035 + m(0, 0.05), 0.515], occhio: (l) => [l * m(0.158, 0.163), 0.99 + m(0, 0.045), 0.694], coda: [[0, m(0.80, 0.76), -0.455], [0, 0.63, -0.535], [0, 0.42, -0.545]] }
}

function campo(e) {
  const { osso, uovo } = F, K = misure(e), m = K.m, su = m(0, 0.05), L = [
    uovo([0, 0.73, 0.24], [0.262, 0.295, 0.26]), uovo([0, m(0.885, 0.925), m(0.20, 0.19)], [m(0.17, 0.18), m(0.15, 0.19), m(0.21, 0.25)]), uovo([0, m(0.70, 0.72), 0], [m(0.292, 0.28), m(0.282, 0.28), 0.35]), uovo([0, m(0.685, 0.645), -0.255], [0.258, m(0.27, 0.262), 0.245]),
    osso([0, 0.80, 0.34], [0, 0.93 + su, 0.50], 0.205, 0.185), uovo([0, 0.985 + su, 0.575], [m(0.195, 0.188), 0.205, 0.195]), uovo([0, m(1.115, 1.235), m(0.535, 0.545)], [m(0.145, 0.125), m(0.125, 0.145), m(0.145, 0.125)]),
    uovo([-0.098, 0.885 + su, 0.63], [0.085, 0.115, 0.105]), uovo([0.098, 0.885 + su, 0.63], [0.085, 0.115, 0.105]), uovo([0, 0.945 + su, 0.735], [0.112, 0.125, 0.105]), osso([0, 0.80 + su, 0.60], [0, 0.755 + su, 0.725], 0.075, 0.030),
    osso([-0.12, 1.052 + su, 0.665], [-0.165, 1.022 + su, 0.625], 0.030, 0.022), osso([0.12, 1.052 + su, 0.665], [0.165, 1.022 + su, 0.625], 0.030, 0.022)]
  for (const [i, z] of K.zampe.entries()) { const d = i < 2, l = i % 2 ? -1 : 1; L.push(osso([z.anca[0] * 0.95, d ? 0.66 : 0.64, z.anca[2]], z.ginocchio, d ? 0.128 : 0.142, 0.086), osso(z.ginocchio, [z.piede[0], 0.085, z.piede[2]], 0.084, 0.094), uovo([z.piede[0], 0.052, z.piede[2] + 0.022], [0.108, 0.062, 0.114])); for (const a of [-0.062, 0, 0.062]) L.push(uovo([z.piede[0] + a, 0.040, z.piede[2] + 0.112 - abs(a) * 0.35], [0.034, 0.036, 0.026])); void l }
  const T = K.tromba, tr = []; for (let i = 0; i + 1 < T.length; i++) { const r = (q) => (0.090 - 0.060 * (q / 7) ** 0.8) * m(1, 1.06); tr.push(osso(T[i], T[i + 1], r(i), r(i + 1))) } const p = T[7]
  tr.push(osso(p, [p[0], p[1] + 0.012, p[2] + 0.038], 0.021, 0.010), osso(p, [p[0], p[1] - 0.026, p[2] + 0.020], 0.019, 0.010))
  const C = K.coda, coda = [osso(C[0], C[1], 0.036, 0.020), osso(C[1], C[2], 0.020, 0.013)], corpo = fondiForme(L, 0.07, [-1, 1].map((l) => { const o = K.occhio(l); return uovo([o[0] + l * 0.012, o[1], o[2] + 0.004], [0.025, 0.020, 0.026].map((q) => q * m(1, 0.74))) }), 0.014), tromba = fondiForme(tr, 0.02), codaF = fondiForme(coda, 0.02)
  const or = [-1, 1].map((l) => { const c = K.orecchio(l), g = 0.55 * l, cg = cos(g), sg = sin(g), u = uovo([0, -0.075, -0.045], [0.016, m(0.095, 0.085), 0.070]), h = uovo([l * 0.010, -0.075, -0.050], [0.010, 0.070, 0.050]); return (x, y, z) => { const a = x - c[0], b = z - c[2], X = a * cg + b * sg, Z = -a * sg + b * cg, d = u(X, y - c[1], Z); return max(d, -h(X, y - c[1], Z) * 0.8) } })
  const us = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25 }
  return { K, f: (x, y, z) => { let d = us(corpo(x, y, z), codaF(x, y, z), 0.05)
    { const t = tromba(x, y, z), v = lim((T[0][1] - y) / (T[0][1] - T[7][1]), 0, 1); d = us(d, t + (z > 0.72 ? 0.0030 * liscio(0.05, 0.2, v) * sin(y * 112 + 9 * abs(x)) * (z > 0.8 ? 1 : 0.4) : 0), 0.055 * liscio(0.70, 0.86, y) + 0.004) } // le rughe della proboscide
    d = us(d, min(or[0](x, y, z), or[1](x, y, z)), 0.03); return max(d + 0.006 * (nuvole(x * 7, y * 7, z * 7, 2) - 0.5), 0.004 - y) } }
}

/** Le quattro ossa che tirano ogni punto, e quanto. */
function pelle(K, x, y, z) {
  const seg = (a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = dx * dx + dy * dy + dz * dz || 1, t = lim(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / l, 0, 1); return hypot(x - a[0] - dx * t, y - a[1] - dy * t, z - a[2] - dz * t) - r }, W = []
  const metti = (i, d, s = 0.035) => W.push([i, exp(-max(d, -0.12) / s)])
  metti(0, min(seg([0, 0.74, 0.30], [0, 0.68, -0.30], 0.25), seg([0, 0.86, 0.22], [0, 0.80, 0.30], 0.17)), 0.045); metti(1, min(seg([0, 0.98, 0.56], [0, 0.94, 0.72], 0.17), seg([0, 1.12, 0.53], [0, 0.9, 0.62], 0.13)), 0.045)
  if (z > 0.70 && abs(x) < 0.15) for (let i = 0; i < 7; i++) metti(TROMBA + i, seg(K.tromba[i], K.tromba[i + 1], 0.085 - 0.008 * i) + (i ? 0 : 0.03), 0.020)
  for (const [i, l] of [[0, 1], [1, -1]]) if (x * l > 0.16 && z < 0.56) { const c = K.orecchio(l), d = hypot(x - c[0], y - c[1] + 0.075, z - c[2] + 0.045); metti(ORECCHIE + i, d - 0.085, 0.02) }
  if (y < 0.70) K.zampe.forEach((q, i) => { if (q.anca[0] * x < 0 && abs(x) > 0.03 || (z > 0) !== (i < 2)) return; metti(ZAMPE + i * 2, seg(q.anca, q.ginocchio, 0.075) + max(0, y - 0.52) * 0.9, 0.035); metti(ZAMPE + i * 2 + 1, seg(q.ginocchio, q.piede, 0.082), 0.030); if (y < 0.2) metti(PIEDI + i, seg([q.piede[0], 0.05, q.piede[2]], [q.piede[0], 0.05, q.piede[2] + 0.09], 0.10) + max(0, y - 0.07) * 0.9 - 0.02, 0.022) })
  if (z < -0.42 && abs(x) < 0.07) { metti(CODA, seg(K.coda[0], K.coda[1], 0.03), 0.02); metti(CODA + 1, seg(K.coda[1], K.coda[2], 0.02), 0.02) }
  W.sort((a, b) => b[1] - a[1]); W.length = min(4, W.length); const s = W.reduce((q, w) => q + w[1], 0) || 1; return W.map(([i, w]) => [i, w / s])
}

const fatte = new Map()
/** Il modello di un'età: pelle, ciocche, e le parti dure (occhi, unghie, zanne). */
export function* scolpisciMammut(e = 0) {
  if (fatte.has(e)) return fatte.get(e)
  const { K, f } = campo(e), g = yield* scolpisciPiano(f, [-0.34, -0.02, -0.62], [0.34, e ? 1.46 : 1.28, 1.05], e ? 0.0190 : 0.0175), P = g.attributes.position, Nn = g.attributes.normal, n = P.count
  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), pelo = new Float32Array(n * 4), verso = new Float32Array(n * 3), col = new Float32Array(n * 3), c = new THREE.Color(), chiaro = new THREE.Color(e ? '#8a5530' : '#ad6d3b'), scuro = new THREE.Color(e ? '#3d2516' : '#5a3719'), pelleC = new THREE.Color('#4d3a31')
  for (let i = 0; i < n; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), nx = Nn.getX(i), ny = Nn.getY(i), nz = Nn.getZ(i), W = pelle(K, x, y, z); W.forEach(([b, w], q) => { si[i * 4 + q] = b; sw[i * 4 + q] = w })
    const inTromba = W.reduce((q, [b, w]) => q + (b >= TROMBA && b < ORECCHIE ? w : 0), 0), giu = lim((K.tromba[0][1] - y) / 0.75, 0, 1), oc = min(...[-1, 1].map((l) => { const o = K.occhio(l); return hypot(x - o[0], (y - o[1]) * 1.2, z - o[2]) })), faccia = liscio(0.60, 0.72, z) * liscio(0.72, 0.85, y), bocca = hypot(x, (y - 0.80) * 1.3, z - 0.74)
    let l = 0.72 + 0.28 * liscio(0.75, 0.45, y) * liscio(0.12, 0.2, y); l = l * (1 - 0.55 * faccia); l += (0.95 - l) * liscio(1.06, 1.18, y); l = l * (1 - inTromba) + inTromba * (0.34 - 0.24 * giu) * (nz > 0.2 ? 1 : 0.5); l *= liscio(0.022, 0.085, oc); l *= liscio(0.03, 0.13, y); l *= liscio(0.03, 0.08, bocca); if (ny < -0.8 && y < 0.1) l = 0
    let vx = 0, vy = -1, vz = z > 0.5 ? (y > 1.05 ? 0.5 : 0.05) : -0.42; const d = vx * nx + vy * ny + vz * nz; vx -= d * nx; vy -= d * ny; vz -= d * nz; const q = hypot(vx, vy, vz) || 1; verso.set([vx / q, vy / q, vz / q], i * 3)
    pelo.set([l, inTromba, liscio(0.10, 0.03, y), 0], i * 4); c.copy(scuro).lerp(chiaro, lim(0.25 + 0.75 * liscio(0.25, 0.95, y) + 0.9 * (nuvole(x * 4, y * 4, z * 4, 3) - 0.5), 0, 1)).lerp(pelleC, lim(1 - l * 6, 0, 1) * 0.85); col.set([c.r, c.g, c.b], i * 3); if (i % 700 === 0) yield
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setAttribute('pelo', new THREE.BufferAttribute(pelo, 4)); g.setAttribute('verso', new THREE.BufferAttribute(verso, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  // ciocche: nastri seminati dove il pelo è lungo; più fitti sulla pancia, sulle spalle e sul ciuffo in testa
  const I = g.index.array, nt = I.length / 3, S = new Float32Array(nt); let tot = 0; for (let t = 0; t < nt; t++) { const a = I[t * 3], y = P.getY(a), l = pelo[a * 4]; tot += l > 0.3 ? l * (0.35 + 1.5 * liscio(0.62, 0.42, y) * liscio(0.12, 0.25, y) + 2.4 * liscio(1.10, 1.22, y) + (P.getZ(a) < -0.5 && y < 0.6 ? 6 : 0)) : 0; S[t] = tot } yield
  const quante = e ? 6200 : 4200, p = [], nr = [], uv = [], ci = [], cw = [], cc = [], ix = []; let t = 0
  for (let k = 0; k < quante; k++) {
    const cerca = (k + caso(k)) / quante * tot; while (t < nt - 1 && S[t] < cerca) t++; const a = I[t * 3 + (k % 3)], b = I[t * 3 + ((k + 1) % 3)], u = 0.6 * caso(k + 0.3), x = P.getX(a) + (P.getX(b) - P.getX(a)) * u, y = P.getY(a) + (P.getY(b) - P.getY(a)) * u, z = P.getZ(a) + (P.getZ(b) - P.getZ(a)) * u, nx = Nn.getX(a), ny = Nn.getY(a), nz = Nn.getZ(a), gonna = liscio(0.62, 0.42, y) * liscio(0.12, 0.3, y), ciuffo = liscio(1.10, 1.2, y), coda = z < -0.5 && y < 0.6 ? 1 : 0
    const lungo = (0.055 + 0.085 * gonna + 0.075 * ciuffo + 0.10 * coda) * (e ? 1.25 : 1) * (0.7 + 0.6 * caso(k + 0.7)) * min(1, pelo[a * 4] * 1.3), w = (0.010 + 0.010 * caso(k + 0.9)), vx = verso[a * 3], vy = verso[a * 3 + 1], vz = verso[a * 3 + 2]; let lx = vy * nz - vz * ny, ly = vz * nx - vx * nz, lz = vx * ny - vy * nx; const sb = (caso(k + 0.1) - 0.5) * 0.7, o = p.length / 3, tinta = 0.72 + 0.62 * caso(k + 0.5)
    for (let j = 0; j < 4; j++) { const v = j / 3, s = lungo * v, al = s * (0.55 - 0.5 * v), cx = x + vx * s + nx * al + lx * sb * s, cy = y + vy * s + ny * al + ly * sb * s - 0.35 * s * v, cz = z + vz * s + nz * al + lz * sb * s, r = w * (1 - 0.55 * v); for (const h of [-1, 1]) { p.push(cx + lx * r * h - nx * 0.004, cy + ly * r * h - ny * 0.004, cz + lz * r * h - nz * 0.004); nr.push(nx + lx * h * 0.35, ny + ly * h * 0.35, nz + lz * h * 0.35); uv.push((k % 4 + 0.5 + h * 0.48) / 4, v); for (let q = 0; q < 4; q++) { ci.push(si[a * 4 + q]); cw.push(sw[a * 4 + q]) } cc.push(col[a * 3] * tinta, col[a * 3 + 1] * tinta, col[a * 3 + 2] * tinta) } if (j < 3) { const q = o + j * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } } if (k % 300 === 0) yield
  }
  const h = new THREE.BufferGeometry(); for (const [nome, A, w] of [['position', p, 3], ['normal', nr, 3], ['uv', uv, 2], ['skinWeight', cw, 4], ['color', cc, 3]]) h.setAttribute(nome, new THREE.Float32BufferAttribute(A, w)); h.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(ci, 4)); h.setIndex(ix)
  // le parti dure: palla dell'occhio, unghie, zanne
  const D = { p: [], n: [], c: [], r: [], i: [], w: [], x: [] }, aggiungi = (q, osso, colore, ruvido) => { const o = D.p.length / 3, A = q.attributes, k = new THREE.Color(); for (let i = 0; i < A.position.count; i++) { D.p.push(A.position.getX(i), A.position.getY(i), A.position.getZ(i)); D.n.push(A.normal.getX(i), A.normal.getY(i), A.normal.getZ(i)); if (typeof colore === 'function') colore(k, A.position.getX(i), A.position.getY(i), A.position.getZ(i)); else k.set(colore); D.c.push(k.r, k.g, k.b); D.r.push(ruvido); D.i.push(osso, 0, 0, 0); D.w.push(1, 0, 0, 0) } for (const i of q.index.array) D.x.push(i + o); q.dispose() }
  for (const l of [-1, 1]) { const o = K.occhio(l), cx = o[0] - l * 0.0035, asse = V(l * 0.86, 0.02, 0.5).normalize(); aggiungi(new THREE.SphereGeometry(e ? 0.0190 : 0.0255, 28, 20).translate(cx, o[1], o[2]), 1, (k, x, y, z) => { const a = V(x - cx, y - o[1], z - o[2]).normalize().dot(asse); k.set(a > 0.93 ? '#050302' : a > 0.70 ? '#4a2407' : '#1c120e') }, 0.05)
    const punti = e ? [[l * 0.088, 0.87, 0.755], [l * 0.125, 0.70, 0.86], [l * 0.205, 0.50, 1.02], [l * 0.290, 0.40, 1.24], [l * 0.300, 0.46, 1.44], [l * 0.215, 0.60, 1.56], [l * 0.120, 0.72, 1.60]] : [[l * 0.088, 0.835, 0.745], [l * 0.096, 0.795, 0.785], [l * 0.106, 0.765, 0.835]], C = new THREE.CatmullRomCurve3(punti.map((q) => V(...q))), nu = e ? 70 : 14, nv = 18, Fr = C.computeFrenetFrames(nu), q = new THREE.BufferGeometry(), pp = [], nn = [], xx = [], R = e ? 0.044 : 0.017
    for (let i = 0; i <= nu; i++) { const u = i / nu, s = C.getPointAt(u), r = R * (e ? 1 - 0.25 * u : 1) * sqrt(max(0.0004, 1 - u ** (e ? 5 : 3))) * (1 + 0.02 * sin(u * 60)); for (let j = 0; j <= nv; j++) { const a = j / nv * 2 * PI, d = Fr.normals[i].clone().multiplyScalar(cos(a)).addScaledVector(Fr.binormals[i], sin(a)); pp.push(s.x + d.x * r, s.y + d.y * r, s.z + d.z * r); nn.push(d.x, d.y, d.z); if (i < nu && j < nv) { const A = i * (nv + 1) + j, B = A + nv + 1; xx.push(A, A + 1, B, A + 1, B + 1, B) } } }
    q.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); q.setIndex(xx); aggiungi(q, 1, (k, x, y, z) => k.set('#e6d3a8').lerp(new THREE.Color('#94683a'), lim(0.75 - (z - 0.72) * 2 + 0.8 * (nuvole(x * 30, y * 9, z * 9, 3) - 0.5), 0, 0.8)), 0.34) }
  for (const [i, z] of K.zampe.entries()) for (const a of [-0.062, 0, 0.062]) aggiungi(new THREE.SphereGeometry(0.023, 16, 10).scale(1, 1.0, 0.62).translate(z.piede[0] + a, 0.034, z.piede[2] + 0.130 - abs(a) * 0.38), PIEDI + i, '#8b7c6a', 0.5)
  const duro = new THREE.BufferGeometry(); for (const [nome, A, w] of [['position', D.p, 3], ['normal', D.n, 3], ['color', D.c, 3], ['ruvido', D.r, 1], ['skinWeight', D.w, 4]]) duro.setAttribute(nome, new THREE.Float32BufferAttribute(A, w)); duro.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(D.i, 4)); duro.setIndex(D.x)
  const forme = { e, K, pelle: g, ciocche: h, duro }; fatte.set(e, forme); return forme
}
